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
  tagline,
  text,
  wordmark,
} from "./_styles";

interface SignupEmailProps {
  siteName: string;
  siteUrl: string;
  recipient: string;
  confirmationUrl: string;
}

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your email to join {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>vaani</Text>
        <Text style={tagline}>वाणी — The Voice of Bharat</Text>
        <Heading style={h1}>Welcome to vaani.</Heading>
        <Text style={text}>
          You're a click away from joining{" "}
          <Link href={siteUrl} style={link}>
            {siteName}
          </Link>
          . Confirm your email ({recipient}) to start posting your first Vaak.
        </Text>
        <Button style={button} href={confirmationUrl}>
          Confirm email
        </Button>
        <Text style={text}>
          If the button doesn't work, paste this link into your browser:
          <br />
          <Link href={confirmationUrl} style={link}>
            {confirmationUrl}
          </Link>
        </Text>
        <Text style={footer}>
          You're receiving this email because you signed up for vaani. If that
          wasn't you, you can safely ignore this message.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default SignupEmail;
