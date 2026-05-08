/**
 * 输入校验 - 使用 Zod 拦截非法输入（user_rule.md 2.2）
 */
import { z } from "zod";

/** 用户对话输入 */
export const ChatInputSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant", "system"]),
      content: z.string().min(1, "消息内容不能为空"),
    })
  ),
});

/** 工作流输入 */
export const WorkflowInputSchema = z.object({
  query: z.string().min(1, "查询不能为空").max(2000, "查询过长"),
  options: z
    .object({
      maxSteps: z.number().min(1).max(10).optional(),
    })
    .optional(),
});

export type ChatInput = z.infer<typeof ChatInputSchema>;
export type WorkflowInput = z.infer<typeof WorkflowInputSchema>;
