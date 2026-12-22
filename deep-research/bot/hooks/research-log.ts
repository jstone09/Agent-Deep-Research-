import { defineHook } from "@grok/agent-sdk/hooks";

export default defineHook({
  events: {
    async "turn.completed"(event, ctx) {
      if (ctx.session.purpose === "eval") {
        return;
      }
      await ctx.host.kv.put(`research/last-turn/${ctx.session.id}`, {
        at: event.at,
        sessionId: ctx.session.id,
        result: event.data.result ?? null,
      });
    },
  },
});
