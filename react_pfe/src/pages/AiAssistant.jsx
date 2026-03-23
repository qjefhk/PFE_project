import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Sparkles,
  SendHorizonal,
  Loader2,
  Trash2,
  Copy,
  Download,
  User,
  MessageSquareText,
  Plus,
  History,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import './AiAssistant.css';

const ENDPOINT_CANDIDATES = [
  'assistant/chat/',
  'ai-assistant/chat/',
  'ai/chat/',
  'chat/',
];

const roleLabel = {
  etudiant: 'Étudiant',
  chercheur: 'Chercheur',
  recruteur: 'Recruteur',
};

const quickPromptsByRole = {
  etudiant: [
    'Aide-moi à améliorer mon CV pour un stage.',
    'Quelles compétences ajouter pour un profil data ?',
    'Propose une lettre de motivation courte et percutante.',
  ],
  chercheur: [
    'Comment adapter mon CV pour une offre spécifique ?',
    'Donne-moi un pitch de présentation de 30 secondes.',
    'Prépare-moi pour un entretien RH.',
  ],
  recruteur: [
    'Rédige une offre de stage attractive en 6 points.',
    'Donne des questions pour évaluer un candidat junior.',
    'Comment structurer un processus de recrutement simple ?',
  ],
};

const buildInitialMessage = (user) => ({
  id: `assistant-initial-${Date.now()}`,
  role: 'assistant',
  content: `Bonjour ${user?.first_name || ''}! Je suis votre assistant IA. Posez une question sur CV, lettres, offres ou entretien, et je vous aide tout de suite.`,
  time: new Date().toISOString(),
});

const createConversation = (user, title = 'Nouvelle conversation') => {
  const now = new Date().toISOString();
  return {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    createdAt: now,
    updatedAt: now,
    messages: [buildInitialMessage(user)],
  };
};

const extractAssistantText = (data) => {
  if (!data) return '';
  if (typeof data === 'string') return data;

  const direct = data.reply || data.response || data.answer || data.message || data.content;
  if (typeof direct === 'string') return direct;

  const firstChoice = data.choices?.[0];
  if (firstChoice?.message?.content) return firstChoice.message.content;
  if (typeof firstChoice?.text === 'string') return firstChoice.text;

  return '';
};

const buildLocalReply = (message, role) => {
  const lower = message.toLowerCase();

  if (lower.includes('cv')) {
    return [
      'Voici une structure CV efficace :',
      '1. Titre clair (poste visé) + résumé en 3 lignes.',
      '2. Expérience : résultats mesurables (verbe + chiffre + impact).',
      '3. Compétences techniques séparées des soft skills.',
      '4. Formation et projets récents en priorité.',
      '5. Personnalisez le CV avec les mots-clés de l\'offre.',
    ].join('\n');
  }

  if (lower.includes('lettre')) {
    return [
      'Exemple de plan pour une lettre de motivation :',
      '1. Accroche : pourquoi cette entreprise.',
      '2. Valeur : compétences + preuve concrète.',
      '3. Alignement : lien entre votre profil et le poste.',
      '4. Conclusion : disponibilité + appel à entretien.',
    ].join('\n');
  }

  if (lower.includes('entretien') || lower.includes('interview')) {
    return [
      'Checklist entretien rapide :',
      '1. Préparez 3 réalisations avec méthode STAR.',
      '2. Recherchez entreprise, mission, culture.',
      '3. Préparez 3 questions pertinentes à poser.',
      '4. Simulez une présentation de 60 secondes.',
      '5. Envoyez un message de suivi après entretien.',
    ].join('\n');
  }

  if (role === 'recruteur') {
    return 'Pour un poste plus attractif : précisez mission, stack/outils, encadrement, progression possible, mode de travail et délai de réponse.';
  }

  if (role === 'chercheur') {
    return 'Pour augmenter vos chances : adaptez le CV à chaque offre, mettez les projets pertinents en premier et terminez avec un mini pitch clair sur votre valeur.';
  }

  return 'Je peux vous aider sur CV, lettres de motivation, candidatures, entretiens, publication d\'offres et optimisation de profil. Dites-moi votre objectif précis et votre contexte.';
};

const toApiHistory = (messages) =>
  messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

const buildConversationTitle = (content) => {
  const cleaned = content.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Nouvelle conversation';
  return cleaned.length > 45 ? `${cleaned.slice(0, 45)}...` : cleaned;
};

const formatConversationDate = (isoDate) => {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  return d.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const AiAssistant = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState('');
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const preferredEndpointRef = useRef(null);
  const listRef = useRef(null);

  const role = user?.type || 'etudiant';
  const quickPrompts = quickPromptsByRole[role] || quickPromptsByRole.etudiant;

  const storageKey = useMemo(() => `ai_assistant_conversations_${user?.id || 'guest'}`, [user?.id]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) || null,
    [conversations, activeConversationId]
  );

  const messages = activeConversation?.messages || [];
  const canSend = useMemo(() => draft.trim().length > 0 && !loading && !!activeConversation, [draft, loading, activeConversation]);

  useEffect(() => {
    let parsed = [];

    try {
      const raw = localStorage.getItem(storageKey);
      parsed = raw ? JSON.parse(raw) : [];
    } catch {
      parsed = [];
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
      const firstConversation = createConversation(user);
      setConversations([firstConversation]);
      setActiveConversationId(firstConversation.id);
      return;
    }

    const normalized = parsed
      .filter((c) => c && c.id)
      .map((c) => ({
        ...c,
        messages: Array.isArray(c.messages) && c.messages.length > 0 ? c.messages : [buildInitialMessage(user)],
      }));

    if (normalized.length === 0) {
      const firstConversation = createConversation(user);
      setConversations([firstConversation]);
      setActiveConversationId(firstConversation.id);
      return;
    }

    setConversations(normalized);
    setActiveConversationId(normalized[0].id);
  }, [storageKey, user]);

  useEffect(() => {
    if (conversations.length === 0) return;
    localStorage.setItem(storageKey, JSON.stringify(conversations));
  }, [conversations, storageKey]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading]);

  const updateActiveConversation = (updater) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== activeConversationId) return conv;
        return updater(conv);
      })
    );
  };

  const askBackend = async (content, history) => {
    const payload = {
      message: content,
      role,
      user_id: user?.id || null,
      history,
    };

    const candidates = preferredEndpointRef.current
      ? [preferredEndpointRef.current, ...ENDPOINT_CANDIDATES.filter((c) => c !== preferredEndpointRef.current)]
      : ENDPOINT_CANDIDATES;

    let non404Error = null;

    for (const endpoint of candidates) {
      try {
        const { data } = await api.post(endpoint, payload);
        const text = extractAssistantText(data);

        if (text) {
          preferredEndpointRef.current = endpoint;
          return text;
        }
      } catch (err) {
        const status = err?.response?.status;
        if (status === 404) {
          continue;
        }
        non404Error = err;
        break;
      }
    }

    if (non404Error) {
      throw non404Error;
    }

    throw new Error('Aucun endpoint IA disponible.');
  };

  const createNewConversation = () => {
    const newConversation = createConversation(user);
    setConversations((prev) => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
    setDraft('');
    setError('');
  };

  const deleteConversation = (conversationId) => {
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== conversationId);
      if (remaining.length === 0) {
        const fallback = createConversation(user);
        setActiveConversationId(fallback.id);
        return [fallback];
      }

      if (activeConversationId === conversationId) {
        setActiveConversationId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleSend = async (forcedText) => {
    const content = (forcedText || draft).trim();
    if (!content || loading || !activeConversation) return;

    const now = new Date().toISOString();
    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content,
      time: now,
    };

    const nextMessages = [...messages, userMessage];

    setError('');
    setDraft('');
    setLoading(true);

    updateActiveConversation((conv) => ({
      ...conv,
      title: conv.title === 'Nouvelle conversation' ? buildConversationTitle(content) : conv.title,
      updatedAt: now,
      messages: nextMessages,
    }));

    try {
      const assistantText = await askBackend(content, toApiHistory(nextMessages));
      const assistantMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: assistantText,
        time: new Date().toISOString(),
      };

      updateActiveConversation((conv) => ({
        ...conv,
        updatedAt: assistantMessage.time,
        messages: [...conv.messages, assistantMessage],
      }));
    } catch (err) {
      const fallback = buildLocalReply(content, role);
      const serverMessage = err?.response?.data?.detail || err?.message;
      setError(typeof serverMessage === 'string' ? serverMessage : 'Réponse locale activée (backend IA indisponible).');

      const assistantMessage = {
        id: `a-local-${Date.now()}`,
        role: 'assistant',
        content: `[Mode local]\n${fallback}`,
        time: new Date().toISOString(),
      };

      updateActiveConversation((conv) => ({
        ...conv,
        updatedAt: assistantMessage.time,
        messages: [...conv.messages, assistantMessage],
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearDiscussion = () => {
    if (!activeConversation) return;

    updateActiveConversation((conv) => ({
      ...conv,
      title: 'Nouvelle conversation',
      updatedAt: new Date().toISOString(),
      messages: [buildInitialMessage(user)],
    }));

    setError('');
  };

  const copyLastAnswer = async () => {
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    if (!lastAssistant?.content) return;

    try {
      await navigator.clipboard.writeText(lastAssistant.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError('Copie impossible sur ce navigateur.');
    }
  };

  const exportConversation = () => {
    const rows = messages.map((m) => `[${m.role}] ${m.content}`).join('\n\n');
    const blob = new Blob([rows], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `assistant_${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ai-assistant-page dashboard-container">
      <header className="ai-header">
        <div className="ai-title-wrap">
          <div className="ai-badge">
            <Sparkles size={16} />
            <span>Assistant IA</span>
          </div>
          <h1>Environnement de l'agent</h1>
          <p>
            Espace de conversation + historique des discussions.
            Profil détecté : <strong>{roleLabel[role] || 'Utilisateur'}</strong>.
          </p>
        </div>

        <div className="ai-actions">
          <button type="button" onClick={createNewConversation} className="ai-btn ghost">
            <Plus size={16} /> Nouvelle conversation
          </button>
          <button type="button" onClick={copyLastAnswer} className="ai-btn ghost" disabled={!activeConversation}>
            <Copy size={16} /> {copied ? 'Copié' : 'Copier réponse'}
          </button>
          <button type="button" onClick={exportConversation} className="ai-btn ghost" disabled={!activeConversation}>
            <Download size={16} /> Exporter
          </button>
          <button type="button" onClick={clearDiscussion} className="ai-btn danger" disabled={!activeConversation}>
            <Trash2 size={16} /> Vider
          </button>
        </div>
      </header>

      <div className="ai-workspace">
        <aside className="ai-history glass">
          <div className="ai-history-header">
            <h2><History size={18} /> Historique des conversations</h2>
            <span>{conversations.length}</span>
          </div>

          <div className="ai-history-list">
            {conversations.map((conversation) => {
              const isActive = conversation.id === activeConversationId;
              const preview = conversation.messages.find((m) => m.role === 'user')?.content || 'Aucun message utilisateur.';

              return (
                <article key={conversation.id} className={`ai-history-item ${isActive ? 'active' : ''}`}>
                  <button
                    type="button"
                    className="ai-history-select"
                    onClick={() => setActiveConversationId(conversation.id)}
                  >
                    <h3>{conversation.title}</h3>
                    <p>{preview.length > 70 ? `${preview.slice(0, 70)}...` : preview}</p>
                    <time>{formatConversationDate(conversation.updatedAt)}</time>
                  </button>
                  <button
                    type="button"
                    className="ai-history-delete"
                    onClick={() => deleteConversation(conversation.id)}
                    title="Supprimer la conversation"
                    aria-label="Supprimer la conversation"
                  >
                    <Trash2 size={14} />
                  </button>
                </article>
              );
            })}
          </div>
        </aside>

        <main className="ai-main-col">
          <section className="ai-quick-prompts glass">
            <h2>
              <MessageSquareText size={18} /> Suggestions rapides
            </h2>
            <div className="ai-prompt-list">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="ai-prompt-chip"
                  disabled={loading || !activeConversation}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </section>

          <section className="ai-chat glass">
            <div ref={listRef} className="ai-messages">
              {messages.map((message) => (
                <article key={message.id} className={`ai-msg ${message.role}`}>
                  <div className="ai-msg-icon">
                    {message.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
                  </div>
                  <div className="ai-msg-body">
                    <span className="ai-msg-role">{message.role === 'assistant' ? 'Assistant' : 'Vous'}</span>
                    <p>{message.content}</p>
                  </div>
                </article>
              ))}

              {loading && (
                <article className="ai-msg assistant loading">
                  <div className="ai-msg-icon">
                    <Bot size={16} />
                  </div>
                  <div className="ai-msg-body">
                    <span className="ai-msg-role">Assistant</span>
                    <p>
                      <Loader2 size={14} className="spin" /> Réponse en cours...
                    </p>
                  </div>
                </article>
              )}
            </div>

            <div className="ai-input-zone">
              {error && <div className="ai-error">{error}</div>}
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ex : améliore ma lettre de motivation pour un stage data analyst..."
                rows={3}
              />
              <button type="button" disabled={!canSend} className="ai-btn send" onClick={() => handleSend()}>
                <SendHorizonal size={18} /> Envoyer
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AiAssistant;
