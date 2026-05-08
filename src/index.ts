/**
 * LangGraph + TypeScript 示例入口
 * 遵循 user_rule.md：winston 日志、Zod 校验、错误处理
 */
import { HumanMessage } from "@langchain/core/messages";
import { workflowGraph } from "./graph.js";
import { logger } from "./logger.js";
import { WorkflowInputSchema } from "./schemas.js";

async function main() {
  logger.info("LangGraph 示例启动");

  try {
    // 1. Zod 校验输入
    const rawInput = { query: process.argv[2] ?? "请帮我分析一下这个问题" };
    const parsed = WorkflowInputSchema.safeParse(rawInput);

    if (!parsed.success) {
      logger.error("输入校验失败", { errors: parsed.error.flatten() });
      process.exit(1);
    }

    const { query } = parsed.data;

    // 2. 构造消息并调用图
    const input = {
      messages: [new HumanMessage(query)],
      stepCount: 0,
    };

    logger.info("开始执行工作流", { query });
    const result = await workflowGraph.invoke(input);

    // 3. 输出结果
    const lastAiMessage = result.messages[result.messages.length - 1];
    const reply = lastAiMessage?.content ?? "无回复";
    const stepCount = result.stepCount ?? 0;

    logger.info("工作流执行完成", { stepCount });
    process.stdout.write(`\n--- 回复 ---\n${reply}\n\n`);
  } catch (err) {
    logger.error("工作流执行失败", {
      error: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    });
    process.exit(1);
  }
}

main();
