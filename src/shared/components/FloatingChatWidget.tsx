import { ChatBubbleOutline, Close, Send } from "@mui/icons-material";
import {
  Box,
  Fab,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";

export function FloatingChatWidget() {
  const [open, setOpen] = useState(false);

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
                LiMa Assistant
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.85 }}>
                Here to help with your farm
              </Typography>
            </Box>
            <IconButton
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              size="small"
              sx={{ color: "inherit" }}
            >
              <Close fontSize="small" />
            </IconButton>
          </Box>

          <Box sx={{ flex: 1, p: 2, bgcolor: "background.default" }}>
            <Box
              sx={{
                maxWidth: "85%",
                p: 1.5,
                borderRadius: 2,
                borderTopLeftRadius: 0.5,
                bgcolor: "background.paper",
                boxShadow: 1,
              }}
            >
              <Typography variant="body2">
                Hi! How can I help you today?
              </Typography>
            </Box>
          </Box>

          <Box
            component="form"
            onSubmit={(event) => event.preventDefault()}
            sx={{ display: "flex", gap: 1, p: 1.5, borderTop: 1, borderColor: "divider" }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Chat is coming soon"
              inputProps={{ "aria-label": "Chat message" }}
              disabled
            />
            <IconButton aria-label="Send message" color="primary" disabled>
              <Send />
            </IconButton>
          </Box>
        </Paper>
      )}

      <Fab
        color="primary"
        aria-label={open ? "Close chat" : "Open chat"}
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
