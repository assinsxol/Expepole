// --- إعدادات Firebase ---
const firebaseConfig = {
    apiKey: "AIzaSy...", // ضع مفتاحك هنا
    authDomain: "your-app.firebaseapp.com",
    databaseURL: "https://your-app-default-rtdb.firebaseio.com",
    projectId: "your-app",
    storageBucket: "your-app.appspot.com",
    messagingSenderId: "...",
    appId: "..."
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// الأسئلة الـ 12 المطلوبة
const questions = [
    "اذكر الأشياء أو الصفات اللي تنجذب لها في الناس بشكل عام (شخصيات، تصرفات، أسلوب حياة).",
    "وش نوع الترفيه اللي تحبه؟ (ألعاب، أفلام، أنمي، رياضة… واذكر أمثلة بالتحديد).",
    "وش أكثر أشياء تخوفك أو تزعجك في الحياة؟ وليش؟ وهل فيه أشياء ما تقدر تتحمل تشوفها؟",
    "تكلم عن أكلك المفضل بشكل عام، وإيش الأشياء اللي تكرهها أو ما تفضلها.",
    "وش الأشياء اللي تستمتع تسويها بيدك أو بنفسك؟ (تصليح، تركيب، صناعة… إلخ).",
    "وش توجهك الدراسي أو الشيء اللي تحب تتعلمه؟ وليش اخترته؟",
    "وش الأشياء اللي تكرهها في الدراسة أو التعلم؟ (مثل الحفظ، اللغات، الروتين…).",
    "لو دخلت مجال التجارة أو العمل الحر، كيف راح تنافس غيرك؟",
    "وش نوع الطقس أو الأجواء اللي تحبها؟ وهل فيه أشياء طبيعية تثير اهتمامك؟",
    "وش أهدافك في المستقبل؟ (مال، وظيفة، مشاريع، أسلوب حياة…).",
    "اذكر أشياء تعتبرها “غريبة أو خارج المألوف” لكن أنت تحبها أو تستمتع فيها.",
    "ماهي اكثر ثلاث صفات تجعلك منجذب نحو الرجال؟؟"
];

let currentStep = 0;
let userAnswers = [];
let userId = "user_" + Math.random().toString(36).substr(2, 9);
let selectedUserId = "";

// بدء الاختبار
function startTest() {
    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('progress-container').classList.remove('hidden');
    showQuestion();
}

// عرض السؤال الحالي
function showQuestion() {
    const container = document.getElementById('questions-container');
    const progress = (currentStep / questions.length) * 100;
    document.getElementById('progress-bar').style.width = progress + "%";

    if (currentStep < questions.length) {
        container.innerHTML = `
            <div class="card active">
                <h3>سؤال ${currentStep + 1}</h3>
                <p>${questions[currentStep]}</p>
                <textarea id="ans-input" placeholder="اكتب إجابتك هنا..."></textarea>
                <button class="main-btn" onclick="saveStep()">السؤال التالي</button>
            </div>
        `;
    } else {
        submitFinal();
    }
}

function saveStep() {
    const input = document.getElementById('ans-input').value;
    if (!input) return alert("الرجاء كتابة إجابة قبل الانتقال.");
    userAnswers.push(input);
    currentStep++;
    showQuestion();
}

// إرسال البيانات لفايربيس
function submitFinal() {
    document.getElementById('questions-container').classList.add('hidden');
    document.getElementById('progress-container').classList.add('hidden');
    document.getElementById('loading-screen').classList.remove('hidden');

    db.ref('tests/' + userId).set({
        answers: userAnswers,
        reply: "",
        status: "pending",
        timestamp: Date.now()
    });

    // الاستماع لوصول الرد
    db.ref('tests/' + userId).on('value', (snapshot) => {
        const data = snapshot.val();
        if (data && data.status === "completed") {
            showResult(data.reply);
        }
    });
}

function showResult(text) {
    document.getElementById('loading-screen').classList.add('hidden');
    document.getElementById('result-screen').classList.remove('hidden');
    document.getElementById('analysis-content').innerText = text;
}

// --- وظائف الإدارة ---

function adminLogin() {
    const code = prompt("أدخل كود الإدارة السري:");
    if (code === "19952710") {
        document.getElementById('admin-panel').classList.remove('hidden');
        fetchPending();
    } else {
        alert("كود خاطئ!");
    }
}

function fetchPending() {
    db.ref('tests').on('value', (snapshot) => {
        const list = document.getElementById('incoming-list');
        list.innerHTML = "";
        const data = snapshot.val();
        for (let id in data) {
            if (data[id].status === "pending") {
                const item = document.createElement('div');
                item.className = "user-item";
                item.innerText = "مستخدم جديد - " + new Date(data[id].timestamp).toLocaleTimeString();
                item.onclick = () => selectUser(id, data[id].answers);
                list.appendChild(item);
            }
        }
    });
}

function selectUser(id, answers) {
    selectedUserId = id;
    const viewer = document.getElementById('selected-user-answers');
    viewer.innerHTML = "<strong>الأجوبة:</strong><br>" + answers.map((a, i) => `${i+1}: ${a}`).join('<br>');
    document.getElementById('reply-section').classList.remove('hidden');
}

function sendAnalysis() {
    const reply = document.getElementById('admin-reply-text').value;
    if (!reply) return alert("اكتب التحليل أولاً.");

    db.ref('tests/' + selectedUserId).update({
        reply: reply,
        status: "completed"
    }).then(() => {
        alert("تم إرسال الرد بنجاح!");
        document.getElementById('reply-section').classList.add('hidden');
        document.getElementById('admin-reply-text').value = "";
    });
}

function closeAdmin() {
    document.getElementById('admin-panel').classList.add('hidden');
}