import { ChatBubbleOutline, Close, Send } from "@mui/icons-material";
import {
  Alert,
  Box,
  CircularProgress,
  Fab,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { apiClient } from "../../../../app/providers/clients/api_client";
import { BrandName } from "../../../../shared/components/BrandName";
import { LimaChatBotEndpoint } from "../../../../app/providers/endpoints/chatbot/limaChatBotEndpoints";
import type {
  ChatMessage,
  ChatPromptRequest,
  ChatPromptResponse,
} from "../../model/chatPrompt";

export function FloatingChatWidget() {
  const { t } = useTranslation("ui");
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submittedPrompt = prompt.trim();
    if (!submittedPrompt || isSending) return;

    setPrompt("");
    setError(null);
    setMessages((current) => [
      ...(current.length === 0
        ? [{ role: "assistant" as const, text: t("chatbot.greeting") }]
        : []),
      { role: "user", text: submittedPrompt },
    ]);
    setIsSending(true);

    try {
      const request: ChatPromptRequest = { prompt: submittedPrompt };
      const result = await apiClient.post<ChatPromptResponse>(
        LimaChatBotEndpoint.SENDCHAT,
        request,
      );
      setMessages((current) => [
        ...current,
        { role: "assistant", text: result.response },
      ]);
    } catch (sendError) {
      setError(
        sendError instanceof Error
          ? sendError.message
          : t("chatbot.sendError"),
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      {open && (
        <Paper
          component="section"
          role="dialog"
          aria-labelledby="floating-chat-title"
          elevation={8}
          sx={{
            position: "fixed",
            right: { xs: 16, sm: 24 },
            bottom: { xs: 152, sm: 88 },
            zIndex: (theme) => theme.zIndex.modal,
            display: "flex",
            flexDirection: "column",
            width: { xs: "calc(100vw - 32px)", sm: 360 },
            maxWidth: 360,
            height: 420,
            maxHeight: "calc(100dvh - 180px)",
            overflow: "hidden",
            borderRadius: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              px: 2,
              py: 1.5,
              color: "primary.contrastText",
              bgcolor: "primary.main",
            }}
          >
            <Box>
              <Typography id="floating-chat-title" variant="subtitle1" fontWeight={700}>
                <BrandName /> {t("chatbot.assistant")}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.85 }}>
                {t("chatbot.subtitle")}
              </Typography>
            </Box>
            <IconButton
              aria-label={t("chatbot.close")}
              onClick={() => setOpen(false)}
              size="small"
              sx={{ color: "inherit" }}
            >
              <Close fontSize="small" />
            </IconButton>
          </Box>

          <Box
            aria-live="polite"
            sx={{
              flex: 1,
              p: 2,
              bgcolor: "background.default",
              overflowY: "auto",
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {messages.length === 0 && (
                <Box
                  sx={{
                    alignSelf: "flex-start",
                    maxWidth: "85%",
                    p: 1.5,
                    borderRadius: 2,
                    borderTopLeftRadius: 0.5,
                    bgcolor: "background.paper",
                    color: "text.primary",
                    boxShadow: 1,
                  }}
                >
                  <Typography variant="body2">{t("chatbot.greeting")}</Typography>
                </Box>
              )}
              {messages.map((message, index) => {
                const isUser = message.role === "user";
                return (
                  <Box
                    key={`${message.role}-${index}`}
                    sx={{
                      alignSelf: isUser ? "flex-end" : "flex-start",
                      maxWidth: "85%",
                      p: 1.5,
                      borderRadius: 2,
                      borderTopLeftRadius: isUser ? 2 : 0.5,
                      borderTopRightRadius: isUser ? 0.5 : 2,
                      bgcolor: isUser ? "primary.main" : "background.paper",
                      color: isUser ? "primary.contrastText" : "text.primary",
                      boxShadow: 1,
                    }}
                  >
                    <Typography variant="body2">{message.text}</Typography>
                  </Box>
                );
              })}
              {isSending && (
                <Box sx={{ alignSelf: "flex-start", p: 1 }}>
                  <CircularProgress size={18} aria-label={t("chatbot.waiting")} />
                </Box>
              )}
            </Box>
          </Box>

          {error && (
            <Alert severity="error" role="alert" sx={{ mx: 1.5, mt: 1 }}>
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: "flex", gap: 1, p: 1.5, borderTop: 1, borderColor: "divider" }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder={t("chatbot.typeMessage")}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              inputProps={{
                "aria-label": t("chatbot.messageLabel"),
                maxLength: 4000,
              }}
              disabled={isSending}
            />
            <IconButton
              type="submit"
              aria-label={t("chatbot.send")}
              color="primary"
              disabled={isSending || !prompt.trim()}
            >
              <Send />
            </IconButton>
          </Box>
        </Paper>
      )}

      <Fab
        color="primary"
        aria-label={open ? t("chatbot.close") : t("chatbot.open")}
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        sx={{
          position: "fixed",
          right: { xs: 16, sm: 24 },
          bottom: { xs: 80, sm: 24 },
          zIndex: (theme) => theme.zIndex.modal,
          boxShadow: 4,
        }}
      >
        {open ? <Close /> : <ChatBubbleOutline />}
      </Fab>
    </>
  );
}
