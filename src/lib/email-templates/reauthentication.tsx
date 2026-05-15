import * as React from "react";

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";

import {
  codeStyle,
  container,
  footer,
  h1,
  main,
  text,
  wordmark,
} from "./_styles";

interface ReauthenticationEmailProps {
  token: string;
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your vaani verification code</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>vaani</Text>
        <Heading style={h1}>Confirm it's you.</Heading>
        <Text style={text}>
          Use the verification code below to confirm your identity:
        </Text>
        <Text style={codeStyle}>{token}</Text>
        <Text style={footer}>
          This code expires shortly. If you didn't request it, you can safely
          ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default ReauthenticationEmail;
