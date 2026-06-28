// ১. লগইন এবং রেজিস্ট্রেশন সুইচ লজিক (Required বাগ ফিক্সড)
function switchAuthMode(mode) {
    const loginBox = document.getElementById('login-box');
    const registerBox = document.getElementById('register-box');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');

    if (mode === 'register') {
        loginBox.style.display = 'none';
        registerBox.style.display = 'block';
        tabLogin.classList.remove('active');
        tabRegister.classList.add('active');

        document.getElementById('login-phone').removeAttribute('required');
        document.getElementById('login-password').removeAttribute('required');
        
        document.getElementById('reg-name').setAttribute('required', 'true');
        document.getElementById('reg-phone').setAttribute('required', 'true');
        document.getElementById('reg-password').setAttribute('required', 'true');
    } else {
        registerBox.style.display = 'none';
        loginBox.style.display = 'block';
        tabRegister.classList.remove('active');
        tabLogin.classList.add('active');

        document.getElementById('reg-name').removeAttribute('required');
        document.getElementById('reg-phone').removeAttribute('required');
        document.getElementById('reg-password').removeAttribute('required');
        
        document.getElementById('login-phone').setAttribute('required', 'true');
        document.getElementById('login-password').setAttribute('required', 'true');
    }
}

// ২. হোম ও প্রোফাইল পেজ সুইচিং (বটম বার)
function switchView(viewName) {
    const homeView = document.getElementById('main-home-view');
    const profileView = document.getElementById('main-profile-view');
    const homeBtn = document.getElementById('nav-home-btn');
    const profileBtn = document.getElementById('nav-profile-btn');

    if (viewName === 'home') {
        if(homeView) homeView.style.display = 'block';
        if(profileView) profileView.style.display = 'none';
        if(homeBtn) homeBtn.classList.add('active');
        if(profileBtn) profileBtn.classList.remove('active');
    } else if (viewName === 'profile') {
        if(homeView) homeView.style.display = 'none';
        if(profileView) profileView.style.display = 'block';
        if(homeBtn) homeBtn.classList.remove('active');
        if(profileBtn) profileBtn.classList.add('active');
    }
}

// ৩. মডাল ও ওয়ালেট কন্ট্রোল
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
}

function switchWalletTab(tabId) {
    document.querySelectorAll('.wallet-form-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.action-tab').forEach(t => t.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');
}

// ৪. নাম্বার টু ইমেল রূপান্তরকারী
function generateFirebaseEmail(phone) {
    let cleanPhone = phone.trim();
    if (cleanPhone.startsWith("+88")) cleanPhone = cleanPhone.replace("+88", "");
    return cleanPhone + "@mysports.com";
}

// ৫. ফায়ারবেস কোর লিসেনার ও ডেটা রেন্ডারিং
window.onload = function() {
    
    auth.onAuthStateChanged((user) => {
        const isHomePage = window.location.pathname.includes("home.html");
        const isIndexPage = window.location.pathname.includes("index.html") || window.location.pathname === "/" || window.location.pathname.endsWith("/");

        if (user) {
            if (isIndexPage) {
                window.location.href = "home.html";
                return;
            }
            if (isHomePage) {
                db.collection("users").doc(user.uid).onSnapshot((doc) => {
                    if (doc.exists) {
                        const userData = doc.data();
                        if(document.getElementById('user-balance')) document.getElementById('user-balance').innerText = "৳ " + userData.balance;
                        if(document.getElementById('modal-user-balance')) document.getElementById('modal-user-balance').innerText = userData.balance;
                        if(document.getElementById('display-my-refer')) document.getElementById('display-my-refer').innerText = userData.myReferCode || userData.phone;
                        if(document.getElementById('user-display-name')) document.getElementById('user-display-name').innerText = userData.name;
                        if(document.getElementById('user-display-phone')) document.getElementById('user-display-phone').innerText = "📱 " + userData.phone;
                        if(userData.avatarUrl && document.getElementById('user-current-avatar')) document.getElementById('user-current-avatar').src = userData.avatarUrl;
                        if(document.getElementById('profile-name-input') && !document.getElementById('profile-name-input').value) document.getElementById('profile-name-input').value = userData.name;
                    }
                });
            }
        } else {
            if (isHomePage) window.location.href = "index.html";
        }
    });

    // লগইন সাবমিট
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const phone = document.getElementById('login-phone').value;
            const password = document.getElementById('login-password').value;
            const fakeEmail = generateFirebaseEmail(phone);

            auth.signInWithEmailAndPassword(fakeEmail, password)
            .then(() => {
                alert("লগইন সফল হয়েছে!");
                window.location.href = "home.html";
            })
            .catch((error) => {
                alert("মোবাইল নাম্বার বা পাসওয়ার্ড ভুল!");
                console.error(error);
            });
        });
    }

    // রেজিস্ট্রেশন সাবমিট
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value.trim();
            const phone = document.getElementById('reg-phone').value.trim();
            const password = document.getElementById('reg-password').value;
            const typedRefer = document.getElementById('reg-refer').value.trim();
            const fakeEmail = generateFirebaseEmail(phone);

            if (password.length < 6) {
                alert("পাসওয়ার্ড সর্বনিম্ন ৬ ডিজিটের হতে হবে!");
                return;
            }

            auth.createUserWithEmailAndPassword(fakeEmail, password)
            .then((cred) => {
                return db.collection("users").doc(cred.user.uid).set({
                    uid: cred.user.uid,
                    name: name,
                    phone: phone,
                    balance: 0,
                    myReferCode: phone,
                    referredBy: typedRefer || "None",
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
            })
            .then(() => {
                alert("অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!");
                window.location.href = "home.html";
            })
            .catch(error => alert("ত্রুটি: " + error.message));
        });
    }

    // প্রোফাইল আপডেট
    const profileForm = document.getElementById('profile-update-form');
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = auth.currentUser;
            if (!user) return;

            const newName = document.getElementById('profile-name-input').value.trim();
            const newAvatarUrl = document.getElementById('profile-avatar-input').value.trim();

            let updateData = { name: newName };
            if (newAvatarUrl) updateData.avatarUrl = newAvatarUrl;

            db.collection("users").doc(user.uid).update(updateData)
            .then(() => alert("প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!"))
            .catch(err => alert("ত্রুটি: " + err.message));
        });
    }
};

// অতিরিক্ত হেল্পার ফাংশনসমূহ
function logoutUser() {
    if (confirm("লগআউট করতে চান?")) auth.signOut().then(() => window.location.href = "index.html");
}

function copyReferCode() {
    const txt = document.getElementById('display-my-refer').innerText;
    navigator.clipboard.writeText(txt).then(() => alert("কোড কপি হয়েছে!"));
}

function loadMatches(cat) {
    const mb = document.getElementById('dynamic-match-box');
    if (mb) mb.innerHTML = `<div class='empty-state-msg'>${cat.toUpperCase()} মোডের ম্যাচ শীঘ্রই লাইভ হবে।</div>`;
}