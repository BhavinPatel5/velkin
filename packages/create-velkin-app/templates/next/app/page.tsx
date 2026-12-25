"use client";

import { useState } from "react";
import { VuAlert } from "@velkin/react/alert";
import { VuAppbar } from "@velkin/react/appbar";
import { VuButton } from "@velkin/react/button";
import { VuCheckbox } from "@velkin/react/checkbox";
import { VuDialog } from "@velkin/react/dialog";
import { VuForm } from "@velkin/react/form";
import { VuInput } from "@velkin/react/input";
import { VuThemeSwitcher } from "@velkin/react/theme-switcher";

export default function HomePage() {
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <>
      <VuAppbar>
        <span slot="start">Velkin starter</span>
        <VuThemeSwitcher slot="end" type="button" size="sm" />
      </VuAppbar>
      <main className="sign-in">
        <h1>Sign in</h1>
        {failed ? (
          <VuAlert
            color="danger"
            heading="Wrong password"
            message="Check the password and try again."
          />
        ) : null}
        <VuForm
          onVuSubmit={(e) => {
            const wrong = e.detail.values.password === "wrong";
            setFailed(wrong);
            setOpen(!wrong);
          }}
        >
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
          <VuButton type="submit" color="primary" block>
            Sign In
          </VuButton>
        </VuForm>
      </main>
      <VuDialog open={open} onVuClose={() => setOpen(false)}>
        <div slot="header">You are signed in</div>
        <div slot="body">Nothing was sent. Replace this page with your own.</div>
        <div slot="footer">
          <VuButton color="primary" onClick={() => setOpen(false)}>
            Close
          </VuButton>
        </div>
      </VuDialog>
    </>
  );
}
