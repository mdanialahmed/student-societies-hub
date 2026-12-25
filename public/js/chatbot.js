/* =====================================================================
   chatbot.js  -  the "Hub Assistant" chat box (on every page)

   Adds an "Ask the Hub" button to the bottom-right corner. It opens a
   small chat window. Each question is sent to the server
   (POST /api/chat), which answers using the live data from MySQL
   (and an AI model, if an AI key has been set up - see README.md).

   The conversation is kept in sessionStorage, so it is still there when
   the visitor moves to another page. It is forgotten when the tab closes.

   Needs common.js (sendData and escapeHtml), so every page loads this
   file AFTER common.js. Everything is inside one function, startChatbot(),
   so its names can never clash with the names in the page's own script.
   ===================================================================== */

function startChatbot() {

  const STORAGE_KEY = 'hubChat';     // the name we save the conversation under
  const MAX_SAVED = 30;              // keep at most 30 messages
  const MAX_SENT = 10;               // send the last 10 to the server, so the bot remembers the chat

  const WELCOME = 'Hi! I\'m the **Hub Assistant**. I can help you find a society, explain membership, ' +
                  'or check which events still have places. What would you like to know?';

  const SUGGESTIONS = [
    'Which societies can I join?',
    'What events are coming up?',
    'How much is membership?',
    'I like music - what fits me?'
  ];

  const MODE_TEXT = {
    gemini: 'AI answers from live Hub data',
    claude: 'AI answers from live Hub data',
    basic: 'Quick answers from live Hub data'
  };


  /* -------------------------------------------------------------------
     1. ADD THE CHAT BOX TO THE PAGE
     ------------------------------------------------------------------- */

  let suggestionButtons = '';
  for (const text of SUGGESTIONS) {
    suggestionButtons += '<button type="button" class="chat-chip">' + escapeHtml(text) + '</button>';
  }

  const chatIcon = `
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6l-.9 3.4c-.1.4.3.7.7.5L9.3 19c.9.2 1.8.3 2.7.3 5.5 0 10-3.6 10-8.1S17.5 3 12 3zm-4 9.3a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"/>
    </svg>`;

  document.body.insertAdjacentHTML('beforeend', `
    <button type="button" class="chat-launcher" id="chat-launcher"
            aria-expanded="false" aria-controls="chat-panel">
      <span class="chat-launcher__icon">${chatIcon}</span>
      <span class="chat-launcher__text">Ask the Hub</span>
    </button>

    <section class="chat-panel" id="chat-panel" role="dialog" aria-labelledby="chat-title" hidden>
      <header class="chat-panel__head">
        <span class="chat-avatar">${chatIcon}</span>
        <div class="chat-panel__title">
          <h2 id="chat-title">Hub Assistant</h2>
          <p id="chat-status">Ask about societies, membership and events</p>
        </div>
        <button type="button" class="chat-icon-btn" id="chat-new" aria-label="Start a new chat" title="Start a new chat">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>
        </button>
        <button type="button" class="chat-icon-btn" id="chat-close" aria-label="Close chat" title="Close chat">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7l-1.4-1.4L9.2 12 2.9 5.7l1.4-1.4 6.3 6.3 6.3-6.3z"/></svg>
        </button>
      </header>

      <div class="chat-log" id="chat-log" role="log" aria-live="polite" aria-label="Conversation"></div>

      <div class="chat-suggestions" id="chat-suggestions" aria-label="Suggested questions">${suggestionButtons}</div>

      <form class="chat-form" id="chat-form">
        <label class="visually-hidden" for="chat-input">Type your question</label>
        <textarea id="chat-input" rows="1" maxlength="500" placeholder="Type your question..." autocomplete="off"></textarea>
        <button type="submit" class="chat-send" id="chat-send" aria-label="Send">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>
        </button>
      </form>
      <p class="chat-note">Answers can be wrong. Check the details on the page before you book.</p>
    </section>`);

  // The parts we need
  const launcher = document.getElementById('chat-launcher');
  const panel = document.getElementById('chat-panel');
  const log = document.getElementById('chat-log');
  const statusText = document.getElementById('chat-status');
  const suggestions = document.getElementById('chat-suggestions');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const sendButton = document.getElementById('chat-send');


  /* -------------------------------------------------------------------
     2. REMEMBER THE CONVERSATION BETWEEN PAGES
     sessionStorage can throw an error (for example in private mode),
     so we use try / catch - the chat still works, it just forgets.
     ------------------------------------------------------------------- */

  let state = { open: false, mode: '', messages: [] };
  try {
    const savedText = sessionStorage.getItem(STORAGE_KEY);
    if (savedText) {
      const saved = JSON.parse(savedText);
      if (saved && Array.isArray(saved.messages)) {
        state = saved;
      }
    }
  } catch (error) {
    // nothing saved, start a new chat
  }

  function save() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // storage not available - nothing to do
    }
  }

  let waiting = false;   // true while we wait for the server's answer


  /* -------------------------------------------------------------------
     3. SHOWING MESSAGES

     The bot may answer with a little formatting:
        **bold**     - a list item     [text](membership.html)
     We first make the text safe with escapeHtml() (no XSS), and only then
     turn these few patterns into HTML. Links are only allowed to the
     four pages of this website, so a bad answer cannot send anyone away.
     ------------------------------------------------------------------- */

  const SAFE_LINK = /^(index|societies|membership|events|login|signup|profile|my-societies|my-bookings)\.html([?#][A-Za-z0-9=#_-]*)?$/;

  // Formatting inside one line
  function formatLine(line) {
    return line
      .replace(/^#{1,6}\s+(.*)$/, '<strong>$1</strong>')            // a heading -> bold text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')              // **bold**
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (all, label, link) {
        if (SAFE_LINK.test(link)) {
          return '<a href="' + link + '">' + label + '</a>';
        }
        return label;                                                // not one of our pages: text only
      })
      .replace(/([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, '<a href="mailto:$1">$1</a>');
  }

  // The whole answer: lines starting with "- ", "* " or "• " become a list
  function formatAnswer(text) {
    const lines = escapeHtml(text).split('\n');
    let html = '';
    let inList = false;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      const listItem = line.match(/^[-*•]\s+(.*)$/);

      if (listItem) {
        if (!inList) {
          html += '<ul>';
          inList = true;
        }
        html += '<li>' + formatLine(listItem[1]) + '</li>';
        continue;
      }
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      if (line !== '') {
        html += '<p>' + formatLine(line) + '</p>';
      }
    }
    if (inList) {
      html += '</ul>';
    }
    return html;
  }

  // The HTML of one message bubble
  function messageHtml(message) {
    if (message.role === 'user') {
      return `
        <div class="chat-msg chat-msg--user">
          <span class="visually-hidden">You said:</span>
          <div class="chat-bubble"><p>${escapeHtml(message.text).replace(/\n/g, '<br>')}</p></div>
        </div>`;
    }
    let extraClass = '';
    if (message.error) {
      extraClass = ' chat-msg--error';
    }
    return `
      <div class="chat-msg chat-msg--bot${extraClass}">
        <span class="visually-hidden">Hub Assistant said:</span>
        <div class="chat-bubble">${formatAnswer(message.text)}</div>
      </div>`;
  }

  function scrollToEnd() {
    log.scrollTop = log.scrollHeight;
  }

  // Draw the whole conversation (when the page opens, or after "new chat")
  function showConversation() {
    let html = messageHtml({ role: 'bot', text: WELCOME });
    for (const message of state.messages) {
      html += messageHtml(message);
    }
    log.innerHTML = html;
    suggestions.hidden = state.messages.length > 0;   // the example questions only show at the start
    if (MODE_TEXT[state.mode]) {
      statusText.textContent = MODE_TEXT[state.mode];
    }
    scrollToEnd();
  }

  // Add one new message at the bottom
  function addMessage(role, text, isError) {
    const message = { role: role, text: text };
    if (isError) {
      message.error = true;
    }
    state.messages.push(message);
    state.messages = state.messages.slice(-MAX_SAVED);
    save();

    log.insertAdjacentHTML('beforeend', messageHtml(message));
    suggestions.hidden = true;
    scrollToEnd();
  }

  // The "..." bubble while the bot is thinking
  function showTyping() {
    log.insertAdjacentHTML('beforeend', `
      <div class="chat-msg chat-msg--bot" id="chat-typing">
        <div class="chat-bubble chat-typing">
          <span class="visually-hidden">Hub Assistant is typing</span>
          <span class="chat-dot"></span><span class="chat-dot"></span><span class="chat-dot"></span>
        </div>
      </div>`);
    scrollToEnd();
  }

  function hideTyping() {
    const typing = document.getElementById('chat-typing');
    if (typing) {
      typing.remove();
    }
  }


  /* -------------------------------------------------------------------
     4. OPEN AND CLOSE
     ------------------------------------------------------------------- */

  function openChat(moveFocus) {
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    document.body.classList.add('chat-is-open');
    state.open = true;
    save();
    scrollToEnd();
    if (moveFocus) {
      input.focus();
    }
  }

  function closeChat(moveFocus) {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('chat-is-open');
    state.open = false;
    save();
    if (moveFocus) {
      launcher.focus();
    }
  }

  launcher.addEventListener('click', function () {
    if (panel.hidden) {
      openChat(true);
    } else {
      closeChat(true);
    }
  });

  document.getElementById('chat-close').addEventListener('click', function () {
    closeChat(true);
  });

  // Escape closes the chat (like the pop-up on the Membership page)
  panel.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeChat(true);
    }
  });

  // "New chat" forgets the conversation
  document.getElementById('chat-new').addEventListener('click', function () {
    if (waiting) {
      return;
    }
    state.messages = [];
    save();
    showConversation();
    input.focus();
  });

  // A link inside the chat takes the visitor to a form, so the chat is
  // closed on the next page and does not cover the form.
  log.addEventListener('click', function (event) {
    if (event.target.closest('a[href$=".html"], a[href*=".html?"], a[href*=".html#"]')) {
      state.open = false;
      save();
    }
  });


  /* -------------------------------------------------------------------
     5. ASK THE SERVER
     ------------------------------------------------------------------- */

  async function ask(question) {
    question = question.trim();
    if (question === '' || waiting) {
      return;
    }

    // The last few messages, so the bot understands "what about that one?"
    // (error messages are not sent - they are not part of the real chat)
    const history = [];
    for (const message of state.messages) {
      if (!message.error) {
        history.push({ role: message.role, text: message.text });
      }
    }

    addMessage('user', question);
    input.value = '';
    resizeInput();

    waiting = true;
    sendButton.disabled = true;
    showTyping();

    try {
      const result = await sendData('/api/chat', {
        message: question,
        history: history.slice(-MAX_SENT)
      });
      hideTyping();

      if (result.ok) {
        addMessage('bot', result.answer.reply);
        state.mode = result.answer.mode;
        save();
        if (MODE_TEXT[state.mode]) {
          statusText.textContent = MODE_TEXT[state.mode];
        }
      } else {
        addMessage('bot', result.answer.message || 'Sorry, something went wrong. Please try again.', true);
      }
    } catch (error) {
      console.log(error);
      hideTyping();
      addMessage('bot', 'I cannot reach the server right now. Check that it is running (node server.js), then try again.', true);
    }

    waiting = false;
    sendButton.disabled = false;
    input.focus();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();      // stay on the page
    ask(input.value);
  });

  // Enter sends the message, Shift + Enter starts a new line
  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      ask(input.value);
    }
  });

  // The text box grows with the text (up to about 4 lines)
  function resizeInput() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  }
  input.addEventListener('input', resizeInput);

  // Clicking an example question asks it
  suggestions.addEventListener('click', function (event) {
    const chip = event.target.closest('.chat-chip');
    if (chip) {
      ask(chip.textContent);
    }
  });


  /* -------------------------------------------------------------------
     6. START
     If the chat was open on the last page, open it again - but only on
     bigger screens, where it does not cover the whole page.
     ------------------------------------------------------------------- */

  showConversation();
  if (state.open && window.matchMedia('(min-width: 681px)').matches) {
    openChat(false);
  }
}

startChatbot();
