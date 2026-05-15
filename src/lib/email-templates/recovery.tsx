import * as React from "react";

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from "@react-email/components";

import {
  button,
  container,
  footer,
  h1,
  link,
  main,
  text,
  wordmark,
} from "./_styles";

interface RecoveryEmailProps {
  siteName: string;
  confirmationUrl: string;
}

export const RecoveryEmail = ({
  siteName,
  confirmationUrl,
}: RecoveryEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Reset your password for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>vaani</Text>
        <Heading style={h1}>Reset your password.</Heading>
        <Text style={text}>
          We received a request to reset your password for {siteName}. Tap the
          button below to choose a new one.
        </Text>
        <Button style={button} href={confirmationUrl}>
          Reset password
        </Button>
        <Text style={text}>
          Or paste this link into your browser:
          <br />
          <Link href={confirmationUrl} style={link}>
            {confirmationUrl}
          </Link>
        </Text>
        <Text style={footer}>
          If you didn't request a password reset, you can ignore this email —
          your password won't be changed.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default RecoveryEmail;
