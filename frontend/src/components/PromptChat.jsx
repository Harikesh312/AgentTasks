import { useState, useRef, useEffect, useCallback } from 'react';
import { FiUser, FiCpu, FiSend, FiMessageSquare, FiCode, FiFile, FiChevronDown, FiChevronRight, FiCopy, FiCheck, FiSearch, FiLayout, FiZap, FiFolder, FiCheckCircle, FiAlertTriangle, FiClock, FiExternalLink, FiPlus, FiMoreVertical, FiEdit2, FiTrash2, FiMenu, FiArrowUp, FiLoader } from 'react-icons/fi';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useAuth } from '../context/AuthContext';
import ChatSidebar from './ChatSidebar';
import ScaledPreview from './ScaledPreview';
import AgentProcessDropdown from './AgentProcessDropdown';
import './PromptChat.css';

import { API_URL } from '../config';

const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hours ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return `${Math.floor(days / 7)} weeks ago`;
};

const PHASE_LABELS = {
  analyzing: 'Analyzing requirements',
  planning: 'Planning the architecture',
  generating: 'Generating code',
  creating_files: 'Creating files',
  complete: 'Finalizing',
  error: 'An error occurred',
};

const MarkdownRenderer = ({ content }) => {
  return (
    <ReactMarkdown
      components={{
        code({ node, inline, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          return !inline && match ? (
            <SyntaxHighlighter
              style={vs}
              language={match[1]}
              PreTag="div"
              customStyle={{ margin: '1em 0', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#ffffff', fontSize: '0.95em', padding: '16px' }}
              {...props}
            >
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          ) : (
            <code className={className} {...props}>
              {children}
            </code>
          );
        }
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

const extractJsonStringValue = (str, startAfterQuoteIdx) => {
  let out = '';
  let i = startAfterQuoteIdx;
  let closed = false;

  while (i < str.length) {
    const ch = str[i];
    if (ch === '\\') {
      if (i + 1 >= str.length) break;
      const next = str[i + 1];
      if (next === 'n') out += '\n';
      else if (next === 'r') out += '\r';
      else if (next === 't') out += '\t';
      else if (next === '"' || next === '\\' || next === '/') out += next;
      else out += next;
      i += 2;
      continue;
    }
    if (ch === '"') {
      closed = true;
      break;
    }
    out += ch;
    i++;
  }

  return { value: out, closed, endIdx: i };
};

const parseStreamProgress = (rawString) => {
  if (!rawString) return { explanation: '', isExplanationComplete: false, files: [] };

  // Strip leading markdown fence if the model emitted ```json
  const cleaned = rawString.replace(/^\s*```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  const trimmed = cleaned.trim();

  if (!trimmed) return { explanation: '', isExplanationComplete: false, files: [] };
  if (!trimmed.startsWith('{')) {
    return { explanation: trimmed, isExplanationComplete: false, files: [] };
  }

  let explanation = '';
  let isExplanationComplete = false;
  const expMatch = cleaned.match(/"explanation"\s*:\s*"/);
  if (expMatch) {
    const res = extractJsonStringValue(cleaned, expMatch.index + expMatch[0].length);
    explanation = res.value;
    isExplanationComplete = res.closed;
  }

  const files = [];
  const seenNames = new Set();

  // Detect files inside files / fixedCode / optimizedCode / scaledCode objects
  const containerMatch = cleaned.match(/"(?:files|fixedCode|optimizedCode|scaledCode)"\s*:\s*\{/);
  if (containerMatch) {
    const filesStr = cleaned.substring(containerMatch.index + containerMatch[0].length);
    const fileKeyRegex = /"([^"\n]+\.[a-zA-Z0-9]+)"\s*:\s*"/g;
    let match;
    while ((match = fileKeyRegex.exec(filesStr)) !== null) {
      const name = match[1];
      if (!seenNames.has(name)) {
        seenNames.add(name);
        const valScan = extractJsonStringValue(filesStr, match.index + match[0].length);
        files.push({
          name,
          isComplete: valScan.closed,
          lines: valScan.value ? valScan.value.split('\n').length : 0,
        });
      }
    }
  }

  // Handle testing type which returns a single string under "testCode"
  const testMatch = cleaned.match(/"testCode"\s*:\s*"/);
  if (testMatch && !seenNames.has('tests.js')) {
    const valScan = extractJsonStringValue(cleaned, testMatch.index + testMatch[0].length);
    files.push({
      name: 'tests.js',
      isComplete: valScan.closed,
      lines: valScan.value ? valScan.value.split('\n').length : 0,
    });
  }

  return { explanation, isExplanationComplete, files };
};

function FileCard({ fileName, code, onOpen }) {
  const lineCount = code.split('\n').length;
  
  const ext = fileName.split('.').pop();
  let Icon = FiFile;
  let color = '#64748b';
  
  if (ext === 'html') { Icon = FiCode; color = '#e44d26'; }
  if (ext === 'css') { Icon = FiCode; color = '#264de4'; }
  if (ext === 'js' || ext === 'jsx') { Icon = FiCode; color = '#f7df1e'; }
  
  return (
    <div className="chat-file-card" onClick={onOpen}>
      <div className="chat-file-icon" style={{ color }}>
        <Icon size={18} />
      </div>
      <div className="chat-file-info">
        <span className="chat-file-name">{fileName}</span>
        <span className="chat-file-meta">{lineCount} lines</span>
      </div>
      <div className="chat-file-action">
        <FiChevronRight size={16} />
      </div>
    </div>
  );
}

export default function PromptChat({ currentTurn, maxTurns, onAgentResponse, questionContext, onOpenPreview, onOpenFile, questionId, onChatLoaded, onGoToChats, pendingChatId, onPendingChatConsumed, onOpenFullPreview, onSubmitSolution, isSubmitEnabled, isSubmittingEval, questionType }) {
  const { user, memoryToken, isLoggedIn } = useAuth();
  
  // Chat content state
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(null);
  const [completedPhases, setCompletedPhases] = useState([]);
  const [streamingText, setStreamingText] = useState('');
  const [liveSteps, setLiveSteps] = useState([]);
  const [liveSummaryTitle, setLiveSummaryTitle] = useState('');
  const [conversationHistory, setConversationHistory] = useState('');
  
  // Sidebar / Chat selection state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeChatId, setActiveChatId] = useState(null);

  // Refs
  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);
  const activeChatIdRef = useRef(null);
  const userStoppedRef = useRef(false);
  const streamedStepsRef = useRef([]);
  const streamedTextRef = useRef('');
  const activeRequestChatIdRef = useRef(null);

  // Sync ref with state to prevent race conditions during streaming
  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  const getHeaders = () => {
    const headers = { 'Content-Type': 'application/json' };
    if (memoryToken) {
      headers['Authorization'] = `Bearer ${memoryToken}`;
    }
    return headers;
  };

  useEffect(() => {
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'user') {
        // User just sent a message. Scroll this new prompt to the top of the view.
        const el = document.getElementById(`chat-bubble-${messages.length - 1}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        // Agent finished, or chat history loaded. Scroll to bottom.
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    adjustTextareaHeight();
  };

  useEffect(() => {
    if (input === '') adjustTextareaHeight();
  }, [input]);

  // Handle loading chat from external navigation (e.g. from ChatsTab)
  useEffect(() => {
    if (pendingChatId && pendingChatId !== activeChatId) {
      handleSelectChat(pendingChatId);
      if (onPendingChatConsumed) onPendingChatConsumed();
    }
  }, [pendingChatId]);

  // Load a chat by ID
  const loadChat = async (chatId) => {
    if (!isLoggedIn) return;
    try {
      const res = await fetch(`${API_URL}/api/chats/${chatId}`, {
        credentials: 'include',
        headers: getHeaders(),
      });
      
      if (res.ok) {
        const chat = await res.json();
        
        // Restore messages
        const restoredMessages = chat.messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
          files: msg.files || null,
          previewHtml: msg.previewHtml || null,
          typeData: msg.typeData || null,
          agentSteps: msg.agentSteps || null,
          summaryTitle: msg.agentSteps?.length
            ? msg.agentSteps.map((s) => s.title.split(' (')[0].split(':')[0].trim()).slice(0, 4).join(', ')
            : '',
          isError: msg.isError || false
        }));
        setMessages(restoredMessages);
        setActiveChatId(chatId);

        // Rebuild conversation history string for context
        let history = '';
        let turns = 0;
        let lastFiles = null;
        let lastPreview = null;
        let lastTypeData = null;

        for (const msg of chat.messages) {
          if (msg.role === 'user') {
            history += `\nUser: ${msg.content}\n`;
            turns++;
          } else {
            history += `Agent: ${msg.content || 'Generated code files.'}\n`;
            if (msg.files) lastFiles = msg.files;
            if (msg.previewHtml) lastPreview = msg.previewHtml;
            if (msg.typeData) lastTypeData = msg.typeData;
          }
        }
        setConversationHistory(history);

        // Notify parent to restore state
        if (onChatLoaded) {
          onChatLoaded({
            turns,
            files: lastFiles,
            previewHtml: lastPreview,
            typeData: lastTypeData,
          });
        }
      }
    } catch (err) {
      console.error('Failed to load chat:', err);
    }
  };

  // Auto-load the most recent chat on mount if no chat is active
  useEffect(() => {
    const fetchLatestChat = async () => {
      if (!isLoggedIn || !questionId) return;
      try {
        const res = await fetch(`${API_URL}/api/chats?questionId=${questionId}`, {
          credentials: 'include',
          headers: getHeaders(),
        });
        if (res.ok) {
          const chats = await res.json();
          if (chats && chats.length > 0) {
            loadChat(chats[0]._id);
          }
        }
      } catch (err) {
        console.error('Failed to auto-load recent chat:', err);
      }
    };

    if (!activeChatIdRef.current && !pendingChatId) {
      fetchLatestChat();
    }
  }, [questionId, isLoggedIn, pendingChatId]);

  const handleSelectChat = (chatId) => {
    if (chatId === activeChatId) return;
    loadChat(chatId);
    setSidebarOpen(false); // Close sidebar on mobile after selection
  };

  const handleNewChat = () => {
    setMessages([]);
    setActiveChatId(null);
    setConversationHistory('');
    setStreamingText('');
    setCurrentPhase(null);
    setCompletedPhases([]);
    setSidebarOpen(false);

    // Notify parent to reset state
    if (onChatLoaded) {
      onChatLoaded({ turns: 0, files: null, previewHtml: null });
    }
  };

  // Chat Persistence Helpers
  const createChat = async (title) => {
    if (!isLoggedIn || !questionId) return null;
    try {
      const res = await fetch(`${API_URL}/api/chats`, {
        method: 'POST',
        credentials: 'include',
        headers: getHeaders(),
        body: JSON.stringify({ questionId, title }),
      });
      if (res.ok) {
        const chat = await res.json();
        return chat._id;
      }
    } catch (err) {
      console.error('Failed to create chat:', err);
    }
    return null;
  };

  const appendMessage = async (chatId, messageData) => {
    if (!isLoggedIn || !chatId) return;
    try {
      await fetch(`${API_URL}/api/chats/${chatId}/messages`, {
        method: 'POST',
        credentials: 'include',
        headers: getHeaders(),
        body: JSON.stringify(messageData),
      });
    } catch (err) {
      console.error('Failed to save message:', err);
    }
  };

  const handleSend = useCallback(async () => {
    if (!input.trim() || currentTurn >= maxTurns || isStreaming) return;

    const submittedPrompt = input.trim();
    const userMsg = { role: 'user', content: submittedPrompt };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsStreaming(true);
    setCurrentPhase(null);
    setCompletedPhases([]);
    setStreamingText('');
    setLiveSteps([]);
    setLiveSummaryTitle('Analyzing request...');
    userStoppedRef.current = false;
    streamedStepsRef.current = [];
    streamedTextRef.current = '';

    let currentChatId = activeChatId;
    const isNewChat = !currentChatId;

    // Ensure we have a chat ID for persistence
    if (isNewChat && isLoggedIn && questionId) {
      let newTitle = submittedPrompt.split('\n')[0].substring(0, 40);
      if (newTitle.length === 40) newTitle += '...';
      currentChatId = await createChat(newTitle);
      if (currentChatId) setActiveChatId(currentChatId);
    }

    // Persist user message
    if (currentChatId) {
      await appendMessage(currentChatId, { role: 'user', content: submittedPrompt });
    }

    // Abort controller for cancellation
    abortControllerRef.current = new AbortController();
    activeRequestChatIdRef.current = currentChatId;

    try {
      const initialChatId = currentChatId;
      
      const contextStr = questionContext
        ? `Question context: ${questionContext}\n\n${conversationHistory}`
        : conversationHistory;

      const response = await fetch(`${API_URL}/api/agent/generate`, {
        method: 'POST',
        headers: getHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          prompt: submittedPrompt,
          context: contextStr || undefined,
          questionType: questionType,
          questionId: questionId,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullStreamedText = '';
      let finalData = null;
      let currentEventName = 'message';
      let streamedStepsSnapshot = [];

      while (true) {
        // If user switched chat while streaming, abort the stream
        if (initialChatId !== activeChatIdRef.current) {
          abortControllerRef.current.abort();
          return;
        }
        
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            currentEventName = line.slice(7).trim();
            continue;
          }
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            try {
              const data = JSON.parse(dataStr);

              if (currentEventName === 'agent_title' && data.title) {
                setLiveSummaryTitle(data.title);
              } else if (currentEventName === 'step_start') {
                const newStep = {
                  id: data.stepId,
                  title: data.title,
                  status: 'running',
                  logs: data.log ? [data.log] : [],
                  durationMs: 0,
                };
                streamedStepsSnapshot = [...streamedStepsSnapshot, newStep];
                streamedStepsRef.current = streamedStepsSnapshot;
                setLiveSteps(streamedStepsSnapshot);
              } else if (currentEventName === 'step_delta') {
                streamedStepsSnapshot = streamedStepsSnapshot.map((s) =>
                  s.id === data.stepId
                    ? { ...s, logs: [...(s.logs || []), data.log] }
                    : s
                );
                streamedStepsRef.current = streamedStepsSnapshot;
                setLiveSteps(streamedStepsSnapshot);
              } else if (currentEventName === 'step_complete') {
                streamedStepsSnapshot = streamedStepsSnapshot.map((s) =>
                  s.id === data.stepId
                    ? {
                        ...s,
                        title: data.title || s.title,
                        status: data.status || 'done',
                        durationMs: data.durationMs || 0,
                        summary: data.summary || '',
                      }
                    : s
                );
                streamedStepsRef.current = streamedStepsSnapshot;
                setLiveSteps(streamedStepsSnapshot);
              }

              if (data.phase) {
                if (data.phase === 'complete') {
                  finalData = data;
                  if (currentPhase) setCompletedPhases((prev) => [...prev, currentPhase]);
                  setCurrentPhase('complete');
                } else if (data.phase === 'error') {
                  setCurrentPhase('error');
                  const errorMsg = `Error: ${data.message}`;
                  setMessages((prev) => [
                    ...prev,
                    {
                      role: 'agent',
                      content: errorMsg,
                      isError: true,
                      agentSteps: streamedStepsSnapshot,
                      summaryTitle: streamedStepsSnapshot.map((s) => s.title).join(', '),
                    },
                  ]);
                  
                  if (currentChatId) {
                    await appendMessage(currentChatId, {
                      role: 'agent',
                      content: errorMsg,
                      isError: true,
                      agentSteps: streamedStepsSnapshot,
                    });
                  }
                  setIsStreaming(false);
                  return;
                } else {
                  setCompletedPhases((prev) => {
                    const newPhases = [...prev];
                    if (currentPhase && !newPhases.includes(currentPhase)) newPhases.push(currentPhase);
                    return newPhases;
                  });
                  setCurrentPhase(data.phase);
                }
              }

              if (data.token) {
                fullStreamedText += data.token;
                streamedTextRef.current = fullStreamedText;
                setStreamingText(fullStreamedText);
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }

      // Check one more time before processing final response
      if (initialChatId !== activeChatIdRef.current) return;

      if (finalData) {
        const agentContent = finalData.explanation || 'Here is what I built for you:';
        const finalSteps = finalData.agentSteps || streamedStepsSnapshot;
        const finalTitle = finalData.summaryTitle || (finalSteps.length ? finalSteps.map((s) => s.title.split(' (')[0].split(':')[0].trim()).slice(0, 4).join(', ') : '');
        const agentMessage = {
          role: 'agent',
          content: agentContent,
          files: finalData.files || null,
          previewHtml: finalData.previewHtml || null,
          typeData: finalData.typeData || null,
          agentSteps: finalSteps,
          summaryTitle: finalTitle,
        };
        setMessages((prev) => [...prev, agentMessage]);

        // Persist agent message
        if (currentChatId) {
          await appendMessage(currentChatId, {
            role: 'agent',
            content: agentContent,
            files: finalData.files || null,
            previewHtml: finalData.previewHtml || null,
            typeData: finalData.typeData || null,
            agentSteps: finalSteps,
          });
        }

        // Update conversation history for follow-up context
        setConversationHistory(
          (prev) =>
            `${prev}\nUser: ${submittedPrompt}\nAgent: ${agentContent}\n`
        );

        if (onAgentResponse) {
          onAgentResponse(submittedPrompt, {
            files: finalData.files,
            previewHtml: finalData.previewHtml,
            explanation: finalData.explanation,
            typeData: finalData.typeData,
          });
        }
      } else {
        // No finalData — treat streamed text as explanation
        const fallbackContent = fullStreamedText || 'Agent completed without structured output.';
        setMessages((prev) => [
          ...prev,
          { role: 'agent', content: fallbackContent },
        ]);

        // Persist agent message
        if (currentChatId) {
          await appendMessage(currentChatId, { role: 'agent', content: fallbackContent });
        }

        if (onAgentResponse) {
          onAgentResponse(submittedPrompt, { files: null, previewHtml: null, explanation: fullStreamedText });
        }
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        if (userStoppedRef.current) {
          const stoppedSteps = (streamedStepsRef.current || []).map((s) =>
            s.status === 'running' ? { ...s, status: 'warning', title: `${s.title} (stopped)` } : s
          );
          const partial = parseStreamProgress(streamedTextRef.current).explanation;
          const stoppedContent = partial
            ? `${partial}\n\n*Generation stopped by user.*`
            : 'Generation stopped by user.';
          const stoppedTitle = stoppedSteps.length
            ? `${stoppedSteps.map((s) => s.title.split(' (')[0].split(':')[0].trim()).slice(0, 3).join(', ')} (stopped)`
            : 'Stopped by user';

          setMessages((prev) => [
            ...prev,
            {
              role: 'agent',
              content: stoppedContent,
              agentSteps: stoppedSteps,
              summaryTitle: stoppedTitle,
            },
          ]);

          const reqChatId = activeRequestChatIdRef.current;
          if (reqChatId) {
            await appendMessage(reqChatId, {
              role: 'agent',
              content: stoppedContent,
              agentSteps: stoppedSteps,
            });
          }
        }
        return;
      }
      console.error('Streaming error:', error);
      const errorMsg = `Error: ${error.message}`;
      setMessages((prev) => [...prev, { role: 'agent', content: errorMsg, isError: true }]);
      
      if (currentChatId) {
        await appendMessage(currentChatId, { role: 'agent', content: errorMsg, isError: true });
      }
    } finally {
      setIsStreaming(false);
      setCurrentPhase(null);
      setCompletedPhases([]);
      setStreamingText('');
      setLiveSteps([]);
      setLiveSummaryTitle('');
      abortControllerRef.current = null;
    }
  }, [input, currentTurn, maxTurns, isStreaming, conversationHistory, questionContext, onAgentResponse, activeChatId, isLoggedIn, questionId]);

  const handleStop = useCallback(() => {
    if (!isStreaming) return;
    userStoppedRef.current = true;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, [isStreaming]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const allPhases = ['analyzing', 'planning', 'generating', 'creating_files'];

  return (
    <div className="prompt-chat-wrapper" id="prompt-chat">
      {/* Sidebar backdrop */}
      {sidebarOpen && (
        <div
          className={`sidebar-backdrop ${sidebarOpen ? 'visible' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Chat Sidebar */}
      {isLoggedIn && (
        <ChatSidebar
          questionId={questionId}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <div className="prompt-chat">
        <div className="chat-header">
          <div className="chat-header-left">
            {isLoggedIn && (
              <button
                className={`history-toggle-btn ${sidebarOpen ? 'active' : ''}`}
                onClick={() => setSidebarOpen(!sidebarOpen)}
                title="Chat History"
              >
                <FiClock size={16} />
              </button>
            )}
            <span className="chat-title"><FiMessageSquare size={16} /> Prompt Chat</span>
          </div>
          <div className="chat-header-right">
            {isLoggedIn && onGoToChats && (
              <button
                className="view-all-chats-btn"
                onClick={onGoToChats}
                title="View All Chats"
              >
                <FiExternalLink size={14} />
                <span>All Chats</span>
              </button>
            )}
            <span className="turn-counter">
              Prompt {Math.min(currentTurn + 1, maxTurns)} of {maxTurns}
            </span>
          </div>
        </div>
        <div className="chat-messages">
          {messages.length === 0 && !isStreaming && (
            <div className="chat-empty">
              <div className="empty-icon-wrapper">
                <FiCpu className="empty-icon" size={40} />
                <div className="empty-icon-ring" />
              </div>
              <p className="empty-title">Write a prompt to instruct the AI agent.</p>
              <p className="empty-hint">Describe what you want the agent to build, fix, or improve. The AI will generate real, working code.</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} id={`chat-bubble-${i}`} className={`chat-bubble ${msg.role} ${msg.isError ? 'error' : ''}`}>
              <div className="bubble-avatar">
                {msg.role === 'user' ? <FiUser size={16} /> : <FiCpu size={16} />}
              </div>
              <div className="bubble-content">
                <span className="bubble-role">{msg.role === 'user' ? 'You' : 'AI Agent'}</span>
                {msg.role === 'agent' && msg.agentSteps && msg.agentSteps.length > 0 && (
                  <AgentProcessDropdown
                    summaryTitle={msg.summaryTitle}
                    steps={msg.agentSteps}
                    isStreaming={false}
                    defaultExpanded={false}
                  />
                )}
                <div className="bubble-text markdown-body">
                  <MarkdownRenderer content={msg.content} />
                </div>
                
                {msg.previewHtml && (
                  <div className="generation-result-card">
                    <div className="result-card-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiCheckCircle size={16} className="success-icon" />
                        <span style={{ fontWeight: 700 }}>Agent successfully generated output</span>
                      </div>
                    </div>
                    <div className="result-card-thumbnail-large">
                      <div className="thumbnail-browser-bar">
                        <div className="thumbnail-dots">
                          <span style={{background:'#ef4444'}}></span>
                          <span style={{background:'#f59e0b'}}></span>
                          <span style={{background:'#10b981'}}></span>
                        </div>
                        <div className="thumbnail-url">localhost:3000</div>
                      </div>
                      <div className="thumbnail-iframe-wrapper">
                        <ScaledPreview html={msg.previewHtml} device="desktop" title="Preview Thumbnail" />
                      </div>
                    </div>
                    <div className="result-card-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                      <button className="btn-primary open-preview-btn-large" onClick={onOpenPreview}>
                        Open Split Preview
                      </button>
                      <button className="btn-outline open-preview-btn-large" style={{ color: '#0f172a', borderColor: '#cbd5e1' }} onClick={() => onOpenFullPreview(msg.previewHtml, 'desktop')}>
                        Open Full Preview
                      </button>
                    </div>
                  </div>
                )}

                {msg.files && Object.keys(msg.files).length > 0 && (
                  <div className="bubble-files-container">
                    <div className="files-created-label">
                      <FiCode size={14} />
                      <span>{Object.keys(msg.files).length} files generated</span>
                    </div>
                    <div className="chat-files-list">
                      {Object.entries(msg.files).map(([fileName, code]) => (
                        <FileCard key={fileName} code={code} fileName={fileName} onOpen={onOpenFile} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Real-time Streaming AI Response */}
          {isStreaming && (
            <div className="chat-bubble agent">
              <div className="bubble-avatar streaming-avatar">
                <FiCpu size={16} />
                <div className="avatar-pulse" />
              </div>
              <div className="bubble-content">
                <span className="bubble-role">AI Agent</span>
                <AgentProcessDropdown
                  summaryTitle={liveSummaryTitle || PHASE_LABELS[currentPhase] || 'Analyzing request...'}
                  steps={liveSteps}
                  isStreaming={true}
                  defaultExpanded={false}
                />
                {streamingText && (() => {
                  const { explanation, isExplanationComplete, files } = parseStreamProgress(streamingText);
                  return (
                    <div className="bubble-text markdown-body" style={{ color: 'var(--text-primary)', marginTop: '8px' }}>
                      {explanation && (
                        <MarkdownRenderer content={explanation + (!isExplanationComplete ? ' ▍' : '')} />
                      )}

                      {files.length > 0 && (
                        <div className="stream-files-progress">
                          {files.map((file) => {
                            const done = file.isComplete || currentPhase === 'creating_files';
                            return (
                              <div key={file.name} className={`stream-file-pill ${done ? 'done' : 'active'}`}>
                                {done ? (
                                  <>
                                    <FiCheckCircle size={14} className="stream-file-check" />
                                    <span className="stream-file-name">Generated {file.name}</span>
                                    {file.lines > 0 && <span className="stream-file-lines">{file.lines} lines</span>}
                                  </>
                                ) : (
                                  <>
                                    <FiLoader size={13} className="spin-icon stream-file-spinner" />
                                    <span className="stream-file-name animated-dots">Generating {file.name}</span>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
        
        {/* Full-width Claude-style Input Area */}
        <div className="chat-input-area">
          <div className="claude-input-container">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={currentTurn >= maxTurns ? 'Max prompt turns reached' : 'Ask the AI agent...'}
              disabled={currentTurn >= maxTurns || isStreaming}
              className="claude-textarea auto-resize"
              id="prompt-input"
              rows={1}
            />
            <button
              type="button"
              onClick={isStreaming ? handleStop : handleSend}
              disabled={isStreaming ? false : (!input.trim() || currentTurn >= maxTurns)}
              className={`claude-send-btn ${isStreaming ? 'is-stop' : ''}`}
              id="send-prompt-btn"
              title={isStreaming ? 'Stop agent' : 'Send prompt'}
              aria-label={isStreaming ? 'Stop agent' : 'Send prompt'}
            >
              {isStreaming ? (
                <div className="claude-stop-square" />
              ) : (
                <FiArrowUp size={18} strokeWidth={2.5} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
