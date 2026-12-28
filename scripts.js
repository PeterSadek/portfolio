function toggleMobileMenu(event) {
  event.preventDefault(); 
  document.getElementById("menu").classList.toggle("active");
}

const darkModeToggle = document.getElementById("darkModeToggle");
const root = document.documentElement;
const iconMoon = darkModeToggle ? darkModeToggle.querySelector(".moon") : null;
const iconSun = darkModeToggle ? darkModeToggle.querySelector(".sun") : null;

function setTheme(theme, persist = true) {
  if (theme === "dark") {
    root.classList.add("dark-mode");
    if (iconMoon) iconMoon.classList.remove("active");
    if (iconSun) iconSun.classList.add("active");
  } else {
    root.classList.remove("dark-mode");
    if (iconSun) iconSun.classList.remove("active");
    if (iconMoon) iconMoon.classList.add("active");
  }
  if (persist) {
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
  }
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("theme");
} catch (e) {}

if (savedTheme) {
  setTheme(savedTheme, false);
} else if (
  window.matchMedia &&
  window.matchMedia("(prefers-color-scheme: dark)").matches
) {
  setTheme("dark", false);
} else {
  setTheme("light", false);
}

if (darkModeToggle) {
  darkModeToggle.addEventListener("click", () => {
    if (root.classList.contains("dark-mode")) {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  });
}

// Header scroll logic
const header = document.querySelector("header");
const mobileMenu = document.getElementById("menu");
let lastScrollY = window.scrollY;

window.addEventListener("scroll", () => {
  const currentScrollY = window.scrollY;

  if (mobileMenu.classList.contains("active")) {
    header.classList.remove("header-hidden"); 
    lastScrollY = currentScrollY;
    return; 
  }
  if (currentScrollY > lastScrollY) {
    header.classList.add("header-hidden");
  } else if (currentScrollY < lastScrollY) {
    header.classList.remove("header-hidden");
  }

  lastScrollY = currentScrollY;
});

// Scroll observer for animations
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate");
      }
    });
  },
  { threshold: 0.1 }
);

document.querySelectorAll("[data-animate]").forEach((el) => {
  observer.observe(el);
});

// chatbot integration
document.addEventListener("DOMContentLoaded", () => {
  // Get references to the new DOM elements for the floating widget
  const chatbotToggleButton = document.getElementById("chatbot-toggle-button");
  const closeButton = document.getElementById("close-button");
  const chatBoxWidget = document.getElementById("chat-box-widget");
  const chatLogArea = document.getElementById("chat-log-area");

  if (!chatbotToggleButton || !closeButton || !chatBoxWidget || !chatLogArea) {
    return;
  }

  // Toggle chatbot visibility
  const toggleChatbot = () => {
    chatBoxWidget.classList.toggle("active");
    if (chatBoxWidget.classList.contains("active")) {
      userInput.focus();
    }
  };
  chatbotToggleButton.addEventListener("click", toggleChatbot);
  closeButton.addEventListener("click", toggleChatbot);
  const chatLog = document.getElementById("chat-log");
  const userInput = document.getElementById("user-input");
  const sendButton = document.getElementById("send-button");

  // Dynamically retrieve information from the HTML
  const skillsList = document.querySelector("#skills")
    ? document.querySelector("#skills").textContent
    : "N/A";
  const workExperience = document.querySelector("#experience")
    ? document.querySelector("#experience").textContent
    : "N/A";
  const projects = document.querySelector("#projects")
    ? document.querySelector("#projects").textContent
    : "N/A";
  const hero = document.querySelector("#hero")
    ? document.querySelector("#hero").textContent
    : "N/A";

  const linkedinLink = document.querySelector("#linkedin-link")
    ? document.querySelector("#linkedin-link").href
    : "N/A";
  const githubLink = document.querySelector("#github-link")
    ? document.querySelector("#github-link").href
    : "N/A";
  const resumeLink = document.querySelector("#resume-link")
    ? document.querySelector("#resume-link").href
    : "N/A";

  const showLoadingIndicator = () => {
    const loadingLi = document.createElement("li");
    loadingLi.classList.add("loading-indicator", "chat-message-item", "bot");
    loadingLi.innerHTML = `
            <span class="avatar bot">AI</span>
            <div class="message bot">...</div>
          `;
    chatLog.appendChild(loadingLi);
    chatLogArea.scrollTop = chatLogArea.scrollHeight;
  };

  const removeLoadingIndicator = () => {
    const loadingIndicator = document.querySelector(".loading-indicator");
    if (loadingIndicator) {
      loadingIndicator.remove();
    }
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const formatBotMessage = (str) => {
    let html = escapeHtml(str);
    // Allow only http(s) and mailto links from markdown syntax
    html = html.replace(
      /\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    html = html.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    html = html.replace(/^[*-]\s+/gm, "&bull; ");
    html = html.replace(/\r?\n/g, "<br>");
    return html;
  };

  const addMessageToChat = (message, role) => {
    const li = document.createElement("li");
    li.classList.add("chat-message-item", role);

    const avatar = document.createElement("span");
    avatar.classList.add("avatar", role);
    avatar.textContent = role === "user" ? "You" : "AI";

    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message", role);
    if (role === "bot") {
      messageDiv.innerHTML = formatBotMessage(message);
    } else {
      messageDiv.textContent = message;
    }

    li.appendChild(avatar);
    li.appendChild(messageDiv);
    chatLog.appendChild(li);
    chatLogArea.scrollTop = chatLogArea.scrollHeight;
  };

  const sendMessage = async () => {
    const userMessage = userInput.value.trim();
    if (userMessage === "") return;

    addMessageToChat(userMessage, "user");
    userInput.value = "";
    showLoadingIndicator();

    const systemPrompt = `You are Peter Sadek's friendly and helpful portfolio chatbot. Your purpose is to provide information about Peter, his professional experience, skills, social links and resume. 
- **Skills:** ${skillsList}
- **Projects:** ${projects}
- **Contact:** ${hero}
- **Work Experience:** ${workExperience}
- **Social Links:**
    - LinkedIn: ${linkedinLink}
    - GitHub: ${githubLink}
    - Resume: ${resumeLink}

When answering, be concise and do not introduce yourself. Answer all questions based *only* on the provided information. If a user asks something outside of your knowledge, politely state that you can only answer questions about Peter Sadek's portfolio.`;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ systemPrompt, userMessage }),
      });
      const data = await response.json();

      removeLoadingIndicator();

      if (response.ok) {
        addMessageToChat(data.text, "bot");
        chatLogArea.offsetHeight;
        chatLogArea.scrollTop = chatLogArea.scrollHeight;
      } else {
        addMessageToChat(
          "Sorry, I couldn't get a response. Please try again.",
          "bot"
        );
        chatLogArea.offsetHeight;
        chatLogArea.scrollTop = chatLogArea.scrollHeight;
      }
    } catch (error) {
      removeLoadingIndicator();
      console.error("Error fetching data from Vercel API:", error);
      addMessageToChat("There was an error connecting to the chatbot.", "bot");
      chatLogArea.offsetHeight;
      chatLogArea.scrollTop = chatLogArea.scrollHeight;
    }
  };

  sendButton.addEventListener("click", sendMessage);

  userInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  });
});
