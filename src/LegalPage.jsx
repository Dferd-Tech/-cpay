
import React from "react";
import { Link } from "react-router-dom";
import Brand from "./Brand";
import "./LegalPage.css";

const CONTACT_EMAIL = "dferd3400@gmail.com";

function LegalLayout({ title, children }) {
  return (
    <main className="legal-page">
      <header className="legal-header">
        <a href="/" className="legal-brand" aria-label="CPAY home">
          <Brand />
        </a>
        <a href="/" className="legal-home-link">Back to CPAY</a>
      </header>

      <article className="legal-content">
        <p className="legal-eyebrow">CPAY LEGAL</p>
        <h1>{title}</h1>
        <p className="legal-updated">Effective date: January 2, 2027</p>
        {children}
        <section className="legal-contact">
          <h2>Contact</h2>
          <p>
            For questions or requests concerning this document, contact
            us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </section>
      </article>

      <footer className="legal-footer">
        <span>© {new Date().getFullYear()} CPAY</span>
        <nav aria-label="Legal pages">
          <a href="/privacy-policy">Privacy Policy</a>
          <a href="/terms-of-service">Terms of Service</a>
        </nav>
      </footer>
    </main>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalLayout title="Privacy Policy">
      <p>
        This Privacy Policy explains how CPAY handles information when
        you use its website, account features, wallet connectivity,
        research tools and demonstration features.
      </p>

      <h2>1. Information We Process</h2>
      <p>Depending on the features you use, CPAY may process:</p>
      <ul>
        <li>
          Account information, including your name and email address
          when you register using email and password.
        </li>
        <li>
          Pi Network account identifiers and usernames when you
          authenticate through Pi Network.
        </li>
        <li>
          Public blockchain wallet addresses when you connect a
          supported wallet.
        </li>
        <li>
          Wallet transaction records and related details associated
          with your CPAY account.
        </li>
        <li>
          Investment demonstration records, including simulated
          holdings and transaction activity.
        </li>
        <li>
          Text or search queries you submit to optional AI voice
          and research features.
        </li>
        <li>
          Technical information, such as IP addresses used for
          security and abuse prevention.
        </li>
        <li>
          Your theme preference, which may be stored in your browser.
        </li>
      </ul>

      <h2>2. How We Use Information</h2>
      <p>Information may be used to:</p>
      <ul>
        <li>Create and manage user accounts.</li>
        <li>Authenticate users and maintain account sessions.</li>
        <li>Connect supported wallets and display blockchain data.</li>
        <li>Maintain transaction and demonstration records.</li>
        <li>Provide requested voice and research functionality.</li>
        <li>Protect the platform against abuse and unauthorized access.</li>
        <li>Maintain, troubleshoot and improve CPAY.</li>
      </ul>

      <h2>3. Third-Party Services</h2>
      <p>
        CPAY relies on third-party services for certain functions.
        Depending on the features you use, these may include:
      </p>
      <ul>
        <li>
          Supabase, for authentication and database services.
        </li>
        <li>
          Pi Network, for Pi account authentication.
        </li>
        <li>
          Solana network infrastructure and wallet software, for
          wallet connectivity and Devnet data.
        </li>
        <li>
          Vercel, for website hosting and deployment.
        </li>
        <li>
          Firecrawl, when you submit a query through the research feature.
        </li>
        <li>
          ElevenLabs, when you submit text to the voice feature.
        </li>
        <li>
          Upstash, for certain security and rate-limiting functions.
        </li>
        <li>
          Pollar, where its wallet connectivity functionality is used.
        </li>
      </ul>
      <p>
        Information sent to these providers is subject to their
        respective privacy policies and service terms. CPAY does not
        control the independent privacy practices of third parties.
      </p>

      <h2>4. AI Voice and Research Features</h2>
      <p>
        Text submitted to the voice feature may be sent to ElevenLabs
        to generate audio. Research queries may be sent to Firecrawl
        to retrieve search results. Do not submit passwords, private
        keys, recovery phrases or other confidential information
        through these features.
      </p>

      <h2>5. Blockchain and Wallet Information</h2>
      <p>
        Public blockchain addresses and transactions may be visible
        on the relevant blockchain network. Connecting a wallet may
        expose its public address and related public network data.
        CPAY does not request your wallet recovery phrase or private
        key.
      </p>

      <h2>6. Data Storage and Security</h2>
      <p>
        CPAY uses service providers and technical safeguards intended
        to protect information. No internet transmission or electronic
        storage system can be guaranteed to be completely secure.
      </p>
      <p>
        Information is retained for as long as reasonably necessary
        for the purposes described in this policy, subject to applicable
        legal requirements and the retention practices of relevant
        service providers.
      </p>

      <h2>7. Your Choices and Privacy Requests</h2>
      <p>
        You may contact CPAY to ask about personal information
        associated with your account, request correction, or ask
        about deletion or other rights available under applicable
        data protection law. Some records may need to be retained
        where legally required or necessary for legitimate security
        purposes.
      </p>
      <p>
        To make a privacy request, email
        {" "}<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        We may need to verify your identity before acting on a request.
      </p>

      <h2>8. Children</h2>
      <p>
        CPAY is not designed to knowingly collect personal information
        from children in circumstances where doing so would violate
        applicable law. Contact us if you believe a child has
        provided personal information to CPAY.
      </p>

      <h2>9. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy as CPAY changes. Updated
        versions will be published on this page with a revised
        effective date.
      </p>
    </LegalLayout>
  );
}

export function TermsOfService() {
  return (
    <LegalLayout title="Terms of Service">
      <p>
        These Terms govern your access to and use of the CPAY website
        and its available features. By using CPAY, you agree to these
        Terms. If you do not agree, do not use the service.
      </p>

      <h2>1. About CPAY</h2>
      <p>
        CPAY is a digital finance demonstration platform that brings
        together account access, wallet connectivity, digital asset
        information and financial technology demonstrations.
      </p>

      <h2>2. Demonstration Platform</h2>
      <p>
        Certain CPAY features are provided for demonstration,
        educational or testing purposes. In particular:
      </p>
      <ul>
        <li>
          Solana wallet functionality is configured for Devnet testing.
        </li>
        <li>
          Investment assets, holdings and trade records are simulated.
        </li>
        <li>
          Simulated investment activity does not execute securities
          trades or move investment funds.
        </li>
        <li>
          Pollar payment processing is not currently available.
        </li>
      </ul>
      <p>
        Do not treat demonstration balances, asset prices, transaction
        records or investment displays as evidence of real funds,
        ownership or completed financial transactions.
      </p>

      <h2>3. No Financial or Investment Advice</h2>
      <p>
        CPAY does not provide personalized financial, investment,
        legal or tax advice through its demonstration features.
        Information displayed on the platform is not a recommendation
        to buy, sell or hold any asset.
      </p>

      <h2>4. Accounts and Security</h2>
      <p>
        You are responsible for providing accurate registration
        information, protecting your account credentials and
        activity performed through your account. Notify us if you
        believe your account has been accessed without authorization.
      </p>
      <p>
        Pi Network authentication and other third-party account
        services are also subject to the applicable provider's terms.
      </p>

      <h2>5. Wallets and Blockchain Networks</h2>
      <p>
        Wallet connectivity may depend on third-party wallet software
        and blockchain infrastructure. You are responsible for
        verifying wallet addresses and understanding the risks of
        blockchain networks. Blockchain transactions may be
        irreversible.
      </p>
      <p>
        CPAY does not ask you to provide wallet private keys or
        recovery phrases. Never disclose these credentials.
      </p>

      <h2>6. Acceptable Use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use CPAY for unlawful activities or fraudulent conduct.</li>
        <li>Attempt unauthorized access to accounts or systems.</li>
        <li>Interfere with the security or operation of the platform.</li>
        <li>Submit malicious code or abuse platform functionality.</li>
        <li>Misrepresent simulated activity as real financial activity.</li>
      </ul>

      <h2>7. Third-Party Services</h2>
      <p>
        CPAY may rely on external providers for authentication,
        hosting, wallet connectivity, blockchain data, AI voice
        generation and research. Their services may be unavailable,
        changed or discontinued independently of CPAY. Your use of
        those services may be subject to their own terms.
      </p>

      <h2>8. Availability and Changes</h2>
      <p>
        We may modify, suspend or discontinue features as the
        platform develops. We do not guarantee uninterrupted
        availability, error-free operation or that every feature
        will remain available.
      </p>

      <h2>9. Disclaimer and Limitation</h2>
      <p>
        To the extent permitted by applicable law, CPAY is provided
        on an "as available" basis without guarantees that the
        platform will meet every user's requirements. Nothing in
        these Terms excludes rights or liabilities that cannot
        lawfully be excluded.
      </p>

      <h2>10. Suspension or Termination</h2>
      <p>
        Access may be restricted or suspended where reasonably
        necessary to protect the platform, users, or comply with
        applicable law.
      </p>

      <h2>11. Changes to These Terms</h2>
      <p>
        We may revise these Terms as the platform changes. Updated
        Terms will be published on this page with a revised
        effective date. Continued use after an update constitutes
        acceptance where permitted by applicable law.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions about these Terms may be sent to
        {" "}<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalLayout>
  );
}

export default function LegalPage() {
  const path = window.location.pathname.replace(/\/+$/, "").toLowerCase();

  if (path === "/privacy-policy") return <PrivacyPolicy />;
  if (path === "/terms-of-service") return <TermsOfService />;

  return null;
}
