<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: '',
  },
  info: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['submit'])

const mode = ref('signin')
const email = ref('')
const password = ref('')
const localError = ref('')
const localInfo = ref('')

watch(
  () => props.error,
  () => {
    localError.value = ''
  },
)

function switchMode(next) {
  mode.value = next
  localError.value = ''
  localInfo.value = ''
}

function submit() {
  if (!email.value.trim() || !password.value) {
    localError.value = 'Please fill in email and password.'
    return
  }
  localInfo.value = ''
  emit('submit', {
    mode: mode.value,
    email: email.value.trim(),
    password: password.value,
  })
}

function handleForgotPassword() {
  localError.value = ''
  localInfo.value =
    'Password reset is not available yet. Please contact support to restore access.'
}
</script>

<template>
  <main class="auth-layout">
    <div class="auth-shell">
      <section class="auth-main">
        <div class="auth-card">
          <div class="logo-row">
            <div class="logo-mark">S</div>
            <div>
              <p class="logo-title">Sowa Humanizer</p>
              <p class="logo-subtitle">app.sowa.ai</p>
            </div>
          </div>

          <div class="tab-switch">
            <button
              type="button"
              :class="{ active: mode === 'signin' }"
              @click="switchMode('signin')"
            >
              Sign in
            </button>
            <button
              type="button"
              :class="{ active: mode === 'signup' }"
              @click="switchMode('signup')"
            >
              Register
            </button>
          </div>

          <div class="copy">
            <h1>{{ mode === 'signup' ? 'Create your workspace account' : 'Welcome back' }}</h1>
            <p>Use your email and password to access the writing workspace.</p>
          </div>

          <label class="field">
            <span>Email</span>
            <input
              v-model="email"
              type="email"
              autocomplete="username"
              placeholder="name@company.com"
            />
          </label>

          <label class="field">
            <span>Password</span>
            <input
              v-model="password"
              type="password"
              autocomplete="current-password"
              placeholder="********"
            />
          </label>

          <button type="button" class="submit-btn" :disabled="loading" @click="submit">
            {{
              loading
                ? mode === 'signup'
                  ? 'Creating account...'
                  : 'Signing in...'
                : mode === 'signup'
                  ? 'Create account'
                  : 'Sign in'
            }}
          </button>

          <p v-if="localError || error" class="msg error">{{ localError || error }}</p>
          <p v-if="localInfo || info" class="msg info">{{ localInfo || info }}</p>

          <div class="row-links">
            <button type="button" class="text-link" @click="handleForgotPassword">
              Forgot password?
            </button>
            <button
              type="button"
              class="text-link"
              @click="switchMode(mode === 'signin' ? 'signup' : 'signin')"
            >
              {{ mode === 'signin' ? 'Need an account?' : 'Already have an account?' }}
            </button>
          </div>

          <p class="footer-note">By continuing, you agree to Terms and Privacy Policy.</p>
        </div>
      </section>

      <aside class="auth-visual">
        <div class="visual-card">
          <p class="visual-eyebrow">Premium AI Humanizer</p>
          <h2>Rewrite with clarity, natural flow, and lower AI detectability</h2>
          <p class="visual-lead">
            Built for students and professionals who need natural, high-quality text fast.
          </p>

          <div class="pill-row">
            <span class="pill">Reliable results</span>
            <span class="pill">Fast workflow</span>
            <span class="pill">Clean history</span>
          </div>

          <ul class="visual-list">
            <li>Session history and saved results</li>
            <li>Compare before/after in one workspace</li>
          </ul>
        </div>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  padding: clamp(1rem, 3vw, 2.2rem);
  background:
    radial-gradient(circle at 9% 14%, rgba(110, 150, 255, 0.2), transparent 35%),
    radial-gradient(circle at 88% 84%, rgba(129, 212, 255, 0.24), transparent 38%),
    linear-gradient(155deg, #f1f5ff 0%, #ecf2ff 50%, #f6f9ff 100%);
  position: relative;
  overflow: hidden;
}

.auth-layout::before {
  content: '';
  position: absolute;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  top: -180px;
  right: -140px;
  background: radial-gradient(circle, rgba(81, 125, 255, 0.18), transparent 70%);
  pointer-events: none;
}

.auth-shell {
  width: min(1120px, 100%);
  margin: 0 auto;
  min-height: calc(100vh - 2 * clamp(1rem, 3vw, 2.2rem));
  display: grid;
  grid-template-columns: minmax(340px, 450px) minmax(360px, 1fr);
  align-items: center;
  gap: clamp(1.4rem, 4vw, 4rem);
  position: relative;
  z-index: 1;
}

.auth-main {
  display: grid;
}

.auth-card {
  width: 100%;
  border: 1px solid rgba(148, 175, 231, 0.42);
  border-radius: 1.25rem;
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(8px);
  box-shadow: 0 26px 70px rgba(24, 50, 124, 0.14);
  padding: 1.35rem;
  display: grid;
  gap: 0.95rem;
}

.logo-row {
  display: flex;
  align-items: center;
  gap: 0.78rem;
}

.logo-mark {
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 0.76rem;
  display: grid;
  place-items: center;
  font-size: 0.88rem;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(150deg, #3b63df, #598dff);
  box-shadow: 0 12px 20px rgba(57, 94, 201, 0.24);
}

.logo-title {
  font-size: 0.92rem;
  font-weight: 780;
  color: var(--text-main);
}

.logo-subtitle {
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 0.1rem;
}

.tab-switch {
  border: 1px solid rgba(151, 174, 224, 0.5);
  border-radius: 0.85rem;
  background: #f4f8ff;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.24rem;
  padding: 0.22rem;
}

.tab-switch button {
  border: 0;
  border-radius: 0.64rem;
  background: transparent;
  height: 2.1rem;
  font-size: 0.78rem;
  font-weight: 700;
  color: #5c6b8d;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-switch button.active {
  background: linear-gradient(145deg, #ffffff, #f8fbff);
  color: #24418b;
  box-shadow: 0 6px 14px rgba(25, 41, 88, 0.1);
}

.copy h1 {
  font-size: clamp(1.45rem, 2.2vw, 2rem);
  line-height: 1.12;
  color: #122247;
  font-weight: 790;
}

.copy p {
  margin-top: 0.28rem;
  font-size: 0.8rem;
  line-height: 1.42;
  color: var(--text-muted);
}

.field {
  display: grid;
  gap: 0.34rem;
}

.field span {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #7584a8;
  font-weight: 760;
}

.field input {
  height: 2.55rem;
  border-radius: 0.84rem;
  border: 1px solid rgba(150, 174, 225, 0.52);
  padding: 0 0.76rem;
  outline: none;
  background: rgba(255, 255, 255, 0.92);
  font-size: 0.95rem;
  color: #1a2850;
}

.field input::placeholder {
  color: #8a98b6;
}

.field input:focus {
  border-color: #537eee;
  box-shadow: 0 0 0 3px rgba(83, 126, 238, 0.16);
}

.submit-btn {
  height: 2.7rem;
  border: 0;
  border-radius: 0.88rem;
  background: linear-gradient(145deg, #355fe0, #4f89ff);
  color: #fff;
  font-size: 0.85rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 16px 30px rgba(53, 94, 212, 0.25);
}

.submit-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  box-shadow: none;
}

.msg {
  font-size: 0.74rem;
  border-radius: 0.74rem;
  padding: 0.5rem 0.62rem;
}

.msg.error {
  color: #8d2020;
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.msg.info {
  color: #0f5f53;
  background: #e8fbf6;
  border: 1px solid #a7f3d0;
}

.row-links {
  display: flex;
  justify-content: space-between;
  gap: 0.62rem;
}

.text-link {
  border: 0;
  padding: 0;
  background: transparent;
  color: #2f4b93;
  font-size: 0.73rem;
  font-weight: 700;
  cursor: pointer;
}

.text-link:hover {
  color: #1d3675;
}

.footer-note {
  font-size: 0.66rem;
  color: #6b7a9a;
}

.auth-visual {
  display: grid;
  align-items: center;
}

.visual-card {
  width: min(100%, 560px);
  border-radius: 1.45rem;
  padding: clamp(1.2rem, 3.4vw, 2.2rem);
  color: #eff4ff;
  background:
    radial-gradient(circle at 82% 6%, rgba(187, 218, 255, 0.42), transparent 48%),
    linear-gradient(150deg, #172f73 0%, #27449b 44%, #3458b8 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 28px 64px rgba(16, 32, 82, 0.33);
}

.visual-eyebrow {
  font-size: 0.7rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  opacity: 0.82;
  margin-bottom: 0.9rem;
}

.visual-card h2 {
  font-size: clamp(1.6rem, 2.5vw, 2.45rem);
  line-height: 1.12;
  font-weight: 780;
}

.visual-lead {
  margin-top: 0.85rem;
  font-size: 0.92rem;
  line-height: 1.52;
  color: rgba(236, 243, 255, 0.9);
}

.pill-row {
  margin-top: 1rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.pill {
  border-radius: 999px;
  border: 1px solid rgba(194, 214, 255, 0.46);
  background: rgba(233, 241, 255, 0.14);
  color: #eff4ff;
  padding: 0.26rem 0.62rem;
  font-size: 0.72rem;
  font-weight: 650;
}

.visual-list {
  margin-top: 1rem;
  display: grid;
  gap: 0.56rem;
  padding: 0;
  list-style: none;
}

.visual-list li {
  position: relative;
  padding-left: 1rem;
  font-size: 0.88rem;
  color: rgba(236, 243, 255, 0.93);
}

.visual-list li::before {
  content: '';
  width: 0.38rem;
  height: 0.38rem;
  border-radius: 50%;
  background: #9dc1ff;
  position: absolute;
  left: 0;
  top: 0.45rem;
}

@media (max-width: 1020px) {
  .auth-shell {
    grid-template-columns: 1fr;
    gap: 1rem;
    min-height: auto;
  }

  .auth-visual {
    order: -1;
  }

  .visual-card {
    width: 100%;
  }
}
</style>
