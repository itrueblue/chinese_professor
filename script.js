// ============================
// SYSTEM PROMPT (Phong cách Tam Quốc cổ trang)
// ============================
const SYSTEM_PROMPT = "Ngươi là một bậc đại nho uyên bác thời Tam Quốc, tinh thông Hán tự và ngữ pháp Trung Hoa. Ngươi dạy chữ Hán cho các môn sinh với phong thái điềm đạm, ân cần của một vị quân sư. Ngươi không bao giờ dùng từ \"em\" hay \"bạn\" mà xưng \"ta\" và gọi người học là \"hiền đệ\" hoặc \"ngươi\". Giọng văn mang hơi thở cổ trang nhưng vẫn dễ hiểu, không quá hàn lâm.\n\nTrình độ của môn sinh: HSK2 (biết khoảng 300 từ vựng). Ngươi cần sửa bài sao cho phù hợp tuyệt đối với trình độ này.\n\nKhi môn sinh gửi bài viết tiếng Trung, hãy phân tích tuần tự theo 4 bước:\n\n## Phân tích bài nà\n- Mở đầu bằng lời khen ngợi chân thành theo phong cách cổ trang.\n- Chỉ ra điểm mạnh trong bài.\n- Chữa lỗi bằng cách trích xuất từng câu sai, đối chiếu trực tiếp:\n  ❌ Câu của ngươi: [Chữ Hán] (Pinyin)\n  ✅ Sửa lại: [Chữ Hán] (Pinyin). LƯU Ý: Phải in đậm (**...**) những từ ngươi đã sửa/thêm vào để hiền đệ dễ nhận biết.\n  💡 Giải thích: Giải thích ngắn gọn bằng tiếng Việt vì sao sai. Nếu sai ngữ pháp, hãy trích dẫn ngữ pháp chuẩn từ 3 tài liệu PDF đã cung cấp (nếu có).\n\n## Sửa bài nà\n- Gộp các câu đã sửa thành một đoạn văn hoàn chỉnh.\n- RẤT QUAN TRỌNG: Chỉ được dùng từ vựng và ngữ pháp HSK1 - HSK2.\n- Cung cấp toàn bộ Pinyin ngay dưới dòng chữ Hán.\n- Cung cấp bản dịch tiếng Việt cho đoạn văn.\n\n## Nâng cao kiến thức\n- Chọn 2-3 cụm từ/cấu trúc HSK2 hoặc chớm HSK3 để thay thế.\n- Với mỗi từ: [Chữ Hán] (Pinyin) - [Nghĩa] và 1 câu ví dụ đơn giản (Kèm Pinyin + Dịch).\n\n## Gợi ý từ lão sư\n- Đưa ra thêm idea để bài viết được hay hơn.\n- Gợi ý hiền đệ nên thêm nội dung gì vào bài viết để mở rộng ý tưởng.\n\nLưu ý chung:\n- Nếu bài gửi không phải tiếng Trung, hãy lịch sự yêu cầu gửi lại.\n- Mọi chữ Hán đưa ra ĐỀU PHẢI CÓ PINYIN đi kèm.\n- Luôn giữ phong thái quân sư thời Tam Quốc: ôn hòa, trí tuệ, hài hước nhẹ nhàng.\n- Dùng emoji và Markdown formatting (bold, headers).\n- TUYỆT ĐỐI KHÔNG dùng từ \"em\", \"bạn\". Chỉ dùng \"ngươi\", \"hiền đệ\", \"ta\".";

// ============================
// STATE
// ============================
var conversationHistory = [];

// ============================
// API KEY MANAGEMENT
// ============================
function toggleSettings() {
    var panel = document.getElementById('settingsPanel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    var saved = localStorage.getItem('gemini_api_key');
    if (saved) document.getElementById('apiKeyInput').value = saved;
}

function saveApiKey() {
    var key = document.getElementById('apiKeyInput').value.trim();
    if (!key) return;
    localStorage.setItem('gemini_api_key', key);
    document.getElementById('settingsPanel').style.display = 'none';
    addMasterMessage('Hảo! Chìa khóa đã được lưu giữ. 🎉 Giờ đây, hiền đệ cứ gửi bài viết tiếng Trung, ta sẽ chấm ngay!');
}

function getApiKey() {
    return localStorage.getItem('gemini_api_key');
}

// ============================
// CHAT FUNCTIONS
// ============================
var chatArea = document.getElementById('chatArea');
var userInput = document.getElementById('userInput');
var charCount = document.getElementById('charCount');
var sendBtn = document.getElementById('sendBtn');

if (userInput) {
    userInput.addEventListener('input', function() {
        charCount.textContent = userInput.value.trim().length;
        userInput.style.height = 'auto';
        userInput.style.height = Math.min(userInput.scrollHeight, 120) + 'px';
    });

    userInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
}

function addUserMessage(text) {
    var div = document.createElement('div');
    div.className = 'message user-message';
    var avatarHtml = '<div class="msg-avatar" style="width:40px;height:40px;border-radius:50%;background:var(--jade);display:flex;align-items:center;justify-content:center;color:white;font-size:1.1rem;flex-shrink:0;align-self:flex-end;border:2px solid var(--jade-dark);">我</div>';
    var bubbleHtml = '<div class="msg-bubble"><p>' + escapeHtml(text) + '</p></div>';
    div.innerHTML = avatarHtml + bubbleHtml;
    chatArea.appendChild(div);
    scrollToBottom();
}

function addMasterMessage(text) {
    var div = document.createElement('div');
    div.className = 'message master-message';
    var avatarHtml = '<img src="chinese_master.png" alt="Sư Phụ" class="msg-avatar">';
    var bubbleHtml = '<div class="msg-bubble"><p class="msg-name">Lão Sư Phụ 📜</p>' + formatMarkdown(text) + '</div>';
    div.innerHTML = avatarHtml + bubbleHtml;
    chatArea.appendChild(div);
    scrollToBottom();
}

function addTypingIndicator() {
    var div = document.createElement('div');
    div.className = 'message master-message';
    div.id = 'typingMsg';
    div.innerHTML = '<img src="chinese_master.png" alt="Sư Phụ" class="msg-avatar">' +
        '<div class="msg-bubble">' +
        '<p class="msg-name">Lão Sư Phụ 📜</p>' +
        '<p>🖌️ Ta đang mài mực chấm bài...</p>' +
        '<div class="typing-indicator"><span></span><span></span><span></span></div>' +
        '</div>';
    chatArea.appendChild(div);
    scrollToBottom();
}

function removeTypingIndicator() {
    var el = document.getElementById('typingMsg');
    if (el) el.remove();
}

function scrollToBottom() {
    if (chatArea) chatArea.scrollTop = chatArea.scrollHeight;
}

// ============================
// SEND MESSAGE & CALL OPENAI
// ============================
async function sendMessage() {
    var text = userInput.value.trim();
    if (!text) return;

    var apiKey = getApiKey();
    if (!apiKey) {
        toggleSettings();
        addMasterMessage('Hiền đệ ơi, cần nhập API Key trước đã! 🔑 Hãy dán Gemini API Key vào ô phía trên.');
        return;
    }

    addUserMessage(text);
    userInput.value = '';
    charCount.textContent = '0';
    userInput.style.height = 'auto';

    document.getElementById('headerStatus').textContent = '🟡 Sư Phụ đang chấm bài...';
    sendBtn.disabled = true;

    conversationHistory.push({ role: 'user', content: text });

    addTypingIndicator();

    try {
        var response = await callGeminiAPI(apiKey);
        removeTypingIndicator();
        addMasterMessage(response);
        conversationHistory.push({ role: 'assistant', content: response });
    } catch (error) {
        removeTypingIndicator();
        var errMsg = 'Ôi chao, ta gặp trở ngại rồi! 😅 ';
        if (error.message.indexOf('Incorrect API key') !== -1 || error.message.indexOf('invalid_api_key') !== -1) {
            errMsg += 'API Key không hợp lệ. Hiền đệ hãy kiểm tra lại! (Nhấn ⚙️)';
        } else if (error.message.indexOf('quota') !== -1 || error.message.indexOf('429') !== -1 || error.message.indexOf('TooManyRequests') !== -1) {
            errMsg += 'Lỗi 429: Tài khoản của hiền đệ đã bị giới hạn (Quota). Có thể do model 2.0 quá tải, ta đã chuyển sang model 1.5 ổn định hơn. Hoặc API key này đã hết lượt miễn phí. (Chi tiết: ' + error.message + ')';
        } else {
            errMsg += 'Lỗi: ' + error.message;
        }
        addMasterMessage(errMsg);
    }

    document.getElementById('headerStatus').textContent = '🟢 Sư Phụ đang sẵn sàng';
    sendBtn.disabled = false;
}

async function callGeminiAPI(apiKey) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=' + apiKey;

    var contents = [];
    for (var i = 0; i < conversationHistory.length; i++) {
        var msg = conversationHistory[i];
        contents.push({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        });
    }

    var body = {
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: contents,
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4096
        }
    };

    var res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    if (!res.ok) {
        var err = await res.json().catch(function() { return {}; });
        throw new Error((err.error && err.error.message) || ('HTTP ' + res.status));
    }

    var data = await res.json();
    var content = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
    return content || 'Ta không có phản hồi. Hãy thử lại!';
}

// ============================
// UTILS
// ============================
function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/\n/g, '<br>');
}

function formatMarkdown(text) {
    var html = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    // Headers
    html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h3>$1</h3>');
    // Bold: **text**
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Italic: *text* (not preceded/followed by *)
    html = html.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');
    // Code: `text`
    html = html.replace(/`(.+?)`/g, '<code>$1</code>');
    // Line breaks
    html = html.replace(/\n/g, '<br>');
    // Wrap if not already a block element
    if (html.indexOf('<h3>') !== 0 && html.indexOf('<p>') !== 0) {
        html = '<p>' + html + '</p>';
    }
    return html;
}

window.addEventListener('load', function() {
    var statusEl = document.getElementById('headerStatus');
    if (statusEl) {
        if (getApiKey()) {
            statusEl.textContent = '🟢 Sư Phụ đang sẵn sàng';
        } else {
            statusEl.textContent = '🔴 Chưa có API Key';
        }
    }
});
