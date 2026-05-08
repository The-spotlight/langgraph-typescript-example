/**
 * LangGraph 工作流示例
 * 演示：Annotation 状态、多节点、条件分支
 */
import {
  StateGraph,
  Annotation,
  START,
  END,
} from "@langchain/langgraph";
import { HumanMessage, AIMessage, type BaseMessage } from "@langchain/core/messages";
import { logger } from "./logger.js";

// ============ 1. 定义状态 Annotation ============
const StateAnnotation = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (left: BaseMessage[], right: BaseMessage | BaseMessage[]) => {
      if (Array.isArray(right)) return left.concat(right);
      return left.concat([right]);
    },
    default: () => [],
  }),
  stepCount: Annotation<number>({
    reducer: (a: number, b: number) => a + b,
    default: () => 0,
  }),
  route: Annotation<string>(),
});

type StateType = typeof StateAnnotation.State;

// ============ 2. 定义节点函数 ============

/** 路由节点：根据用户意图决定下一步 */
const routerNode = (state: StateType) => {
  const lastMessage = state.messages[state.messages.length - 1];
  const content = typeof lastMessage.content === "string" ? lastMessage.content : String(lastMessage.content);
  const lower = content.toLowerCase();

  let route: "analyze" | "summarize" | "default";
  if (lower.includes("分析") || lower.includes("analyze")) {
    route = "analyze";
  } else if (lower.includes("总结") || lower.includes("summarize")) {
    route = "summarize";
  } else {
    route = "default";
  }

  logger.info("路由决策", { route, content: content.slice(0, 50) });
  return { route, stepCount: 1 };
};

/** 分析节点 */
const analyzeNode = (state: StateType) => {
  const lastMessage = state.messages[state.messages.length - 1];
  const content = typeof lastMessage.content === "string" ? lastMessage.content : String(lastMessage.content);

  const response = new AIMessage(
    `[分析结果] 您的问题「${content}」已进入分析流程。分析要点：1) 问题拆解 2) 关键因素识别 3) 结论输出。`
  );
  logger.info("执行分析节点");
  return { messages: [response], stepCount: 1 };
};

/** 总结节点 */
const summarizeNode = (state: StateType) => {
  const lastMessage = state.messages[state.messages.length - 1];
  const content = typeof lastMessage.content === "string" ? lastMessage.content : String(lastMessage.content);

  const response = new AIMessage(
    `[总结结果] 针对「${content}」的总结：核心要点已提炼，建议后续可深入展开具体细节。`
  );
  logger.info("执行总结节点");
  return { messages: [response], stepCount: 1 };
};

/** 默认回复节点 */
const defaultNode = (state: StateType) => {
  const lastMessage = state.messages[state.messages.length - 1];
  const content = typeof lastMessage.content === "string" ? lastMessage.content : String(lastMessage.content);

  const response = new AIMessage(
    `您好！收到您的消息：「${content}」。\n提示：输入包含「分析」或「总结」可触发专项流程。`
  );
  logger.info("执行默认节点");
  return { messages: [response], stepCount: 1 };
};

// ============ 3. 条件边：根据 route 分流 ============
function routeToNext(state: StateType): "analyze" | "summarize" | "default" {
  const route = state.route ?? "default";
  return route as "analyze" | "summarize" | "default";
}

// ============ 4. 构建图 ============
export const workflowGraph = new StateGraph(StateAnnotation)
  .addNode("router", routerNode)
  .addNode("analyze", analyzeNode)
  .addNode("summarize", summarizeNode)
  .addNode("default", defaultNode)
  .addEdge(START, "router")
  .addConditionalEdges("router", routeToNext, {
    analyze: "analyze",
    summarize: "summarize",
    default: "default",
  })
  .addEdge("analyze", END)
  .addEdge("summarize", END)
  .addEdge("default", END)
  .compile();
