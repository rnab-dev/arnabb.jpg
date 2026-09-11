"use client";

import React, { useActionState, useEffect } from "react";
import { loginAction } from "../actions";
import "./login.css";

const initialState = {
  error: "",
};

export default function AdminLoginClient() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <main className="admin-login-page">
      <div className="admin-login-container">
        <div className="admin-login-header">
          <h1 className="admin-login-title">TRAILS OF LIGHT</h1>
          <p className="admin-login-subtitle">ADMINISTRATION</p>
        </div>

        <form className="admin-login-form" action={formAction}>
          {state?.error && (
            <div className="admin-login-error">
              {state.error}
            </div>
          )}

          <div className="admin-login-field">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              required
              autoComplete="email"
              placeholder="Enter your admin email"
              disabled={isPending}
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              disabled={isPending}
            />
          </div>

          <button 
            type="submit" 
            className="admin-login-submit"
            disabled={isPending}
          >
            {isPending ? "Authenticating..." : "Sign In"}
          </button>
        </form>
      </div>
    </main>
  );
}
