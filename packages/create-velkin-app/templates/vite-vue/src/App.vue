<script setup lang="ts">
import { ref } from "vue";
import VuAlert from "@velkin/vue/alert";
import VuAppbar from "@velkin/vue/appbar";
import VuButton from "@velkin/vue/button";
import VuCheckbox from "@velkin/vue/checkbox";
import VuDialog from "@velkin/vue/dialog";
import VuForm from "@velkin/vue/form";
import VuInput from "@velkin/vue/input";
import VuThemeProvider from "@velkin/vue/theme-provider";
import VuThemeSwitcher from "@velkin/vue/theme-switcher";

const failed = ref(false);
const open = ref(false);

function onSubmit(e: CustomEvent<{ values: Record<string, unknown> }>) {
  failed.value = e.detail.values.password === "wrong";
  open.value = !failed.value;
}
</script>

<template>
  <VuThemeProvider persist>
    <VuAppbar>
      <span slot="start">Velkin starter</span>
      <VuThemeSwitcher slot="end" type="button" size="sm" />
    </VuAppbar>
    <main class="sign-in">
      <h1>Sign in</h1>
      <VuAlert
        v-if="failed"
        color="danger"
        heading="Wrong password"
        message="Check the password and try again."
      />
      <VuForm @vu-submit="onSubmit">
        <VuInput label="Email" type="email" name="email" autocomplete="email" required block />
        <VuInput
          label="Password"
          type="password"
          name="password"
          autocomplete="current-password"
          hint="This is a demo: “wrong” shows the error, anything else signs you in."
          required
          block
        />
        <VuCheckbox name="remember" label="Remember me" />
        <VuButton type="submit" color="primary" block>Sign In</VuButton>
      </VuForm>
    </main>
    <VuDialog :open="open" @vu-close="open = false">
      <div slot="header">You are signed in</div>
      <div slot="body">Nothing was sent. Replace this page with your own.</div>
      <div slot="footer">
        <VuButton color="primary" @click="open = false">Close</VuButton>
      </div>
    </VuDialog>
  </VuThemeProvider>
</template>
