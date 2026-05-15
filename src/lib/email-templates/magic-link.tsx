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

interface MagicLinkEmailProps {
  siteName: string;
  confirmationUrl: string;
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
}: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your sign-in link for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>vaani</Text>
        <Heading style={h1}>Your sign-in link.</Heading>
        <Text style={text}>
          Tap the button below to sign in to {siteName}. The link expires
          shortly for your security.
        </Text>
        <Button style={button} href={confirmationUrl}>
          Sign in to vaani
        </Button>
        <Text style={text}>
          Or paste this link into your browser:
          <br />
          <Link href={confirmationUrl} style={link}>
            {confirmationUrl}
          </Link>
        </Text>
        <Text style={footer}>
          If you didn't request this link, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default MagicLinkEmail;
