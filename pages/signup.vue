<template>
  <div class="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center py-6">
    <div class="cyber-panel overflow-hidden">
      <div class="h-3 w-full bg-gradient-to-r from-[#6246EA] via-[#8B74FF] to-[#6246EA]" />
      <div class="p-6 sm:p-7">
        <div class="mb-6 text-center">
          <div class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-cyber-primary/12 text-2xl text-cyber-primary dark:text-cyber-ice" aria-hidden="true">
            ✦
          </div>
          <h1 class="mt-3 font-display text-2xl font-bold text-cyber-ink sm:text-3xl">Choose yourself</h1>
          <p class="mt-1 text-sm text-muted">One account. Every activity you care about.</p>
        </div>

        <form class="space-y-4" @submit.prevent="onSignup">
          <div>
            <label class="label" for="email">Email</label>
            <input id="email" v-model="email" type="email" required class="cyber-input" autocomplete="email" placeholder="you@example.com" />
          </div>
          <div>
            <label class="label" for="pw">Password</label>
            <div class="relative">
              <input
                id="pw"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                minlength="6"
                class="cyber-input pr-12"
                autocomplete="new-password"
                placeholder="At least 6 characters"
              />
              <button
                type="button"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-cyber-muted transition-colors hover:bg-cyber-panel-2 hover:text-cyber-ink"
                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                :aria-pressed="showPassword"
                :title="showPassword ? 'Hide password' : 'Show password'"
                @click="showPassword = !showPassword"
              >
                <svg v-if="showPassword" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                  <path d="m1 1 22 22" />
                </svg>
                <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <p v-if="err" class="rounded-xl border border-cyber-danger/30 bg-cyber-danger/10 px-3 py-2 text-xs font-medium text-cyber-danger" role="alert">
            {{ err }}
          </p>
          <p v-if="!configured" class="rounded-xl border border-cyber-warning/30 bg-cyber-warning/10 p-3 text-xs leading-relaxed text-cyber-warning">
            Supabase is not configured yet. See README for setup.
          </p>

          <button type="submit" class="cyber-button cyber-button--primary w-full !py-3" :disabled="busy">
            {{ busy ? 'Creating…' : 'Create account' }}
          </button>

          <NuxtLink to="/login" class="block pt-1 text-center text-xs font-medium text-cyber-primary hover:underline dark:text-cyber-ice">
            Already have an account? Log in
          </NuxtLink>

          <div v-if="msg" class="space-y-2 rounded-xl border border-cyber-success/30 bg-cyber-success/10 p-3 text-xs text-cyber-ink" role="status">
            <p class="font-semibold text-cyber-success">{{ msg }}</p>
            <p class="text-cyber-muted">
              Check your inbox and spam folder. If you don't receive an email while testing locally, disable <strong>Confirm email</strong> in Supabase Dashboard → Authentication → Providers → Email.
            </p>
            <button
              v-if="canResend"
              type="button"
              class="font-semibold text-cyber-primary underline dark:text-cyber-ice"
              :disabled="resending"
              @click="onResend"
            >
              {{ resending ? 'Sending…' : 'Resend confirmation email' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <p class="mt-4 text-center font-mono-ui text-xs text-dim">
      No mandatory categories · Your progression starts here
    </p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { signUp, resendConfirmation, init, configured } = useAuth()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const busy = ref(false)
const resending = ref(false)
const canResend = ref(false)
const err = ref('')
const msg = ref('')

onMounted(() => init())

async function onSignup() {
  busy.value = true
  err.value = ''
  msg.value = ''
  canResend.value = false
  try {
    const res = await signUp(email.value, password.value)
    if (res.session) {
      await navigateTo('/dashboard')
      return
    }
    if (res.alreadyExists) {
      err.value = 'An account with this email already exists. Try logging in or resetting your password.'
      return
    }
    canResend.value = true
    msg.value = 'Account created. Check your email to confirm, then log in.'
  } catch (e: unknown) {
    err.value = e instanceof Error ? e.message : 'Sign-up failed.'
  } finally {
    busy.value = false
  }
}

async function onResend() {
  if (!email.value.trim()) return
  resending.value = true
  try {
    await resendConfirmation(email.value)
    msg.value = 'Confirmation email resent. Check your inbox and spam folder.'
  } catch (e: unknown) {
    err.value = e instanceof Error ? e.message : 'Could not resend confirmation email.'
  } finally {
    resending.value = false
  }
}
</script>
