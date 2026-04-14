import { GoogleGenAI, ThinkingLevel, GenerateContentResponse } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export const generateRecruitmentMaterials = async (notes: string) => {
  const prompt = `
    你是一位资深人力资源专家和技术招聘人员。
    请根据以下原始笔记生成两个不同的部分。
    **重要提示**：你必须为每个部分使用以下确切的标题：
    
    # LinkedIn 职位描述
    （随后是为 LinkedIn 量身定制的精炼、专业且引人入胜的职位描述。包括“关于职位”、“职责范围”、“任职资格”和“为什么加入我们”等部分。）
    
    # 面试指南
    （随后是 10 个针对性的行为面试问题。这些问题应专门针对你刚刚创建的职位描述中提到的软技能和硬技能。对于每个问题，请简要说明它评估的是哪项技能。）

    原始笔记：
    ${notes}
    
    请使用中文生成内容。
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
    },
  });

  return response.text;
};

export const getChatResponse = async (history: { role: 'user' | 'bot', text: string }[], message: string, context: string) => {
  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: `你是一位得力的招聘助手。你负责帮助用户完善职位描述和面试指南。
      这是你们正在讨论的当前内容：
      
      ${context}
      
      请根据用户关于此内容的要求提供帮助。请始终使用中文回答。`,
    },
  });

  const response = await chat.sendMessage({ message });
  return response.text;
};
