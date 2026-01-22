import { GoogleGenAI, Type } from "@google/genai";
import type { Transaction } from "../types";

// As per instructions, API key must be from process.env.API_KEY
const ai = new GoogleGenAI({apiKey: process.env.API_KEY!});
const model = 'gemini-2.5-flash';

export const suggestCategory = async (title: string, categories: string[]): Promise<string | null> => {
    try {
        const prompt = `Given the transaction title "${title}", suggest the most appropriate category from the following list: ${categories.join(', ')}. Return only the category name, nothing else.`;
        
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });
        
        const suggestedCategory = response.text.trim();
        
        if (categories.includes(suggestedCategory)) {
            return suggestedCategory;
        }
        
        return null;
    } catch (error) {
        console.error("Error suggesting category:", error);
        return null;
    }
};

export const getFinancialInsight = async (income: number, expenses: number, expenseBreakdown: string): Promise<string> => {
    try {
        const prompt = `
        As a financial advisor, analyze the following monthly data and provide a concise, helpful insight (2-3 sentences).
        - Total Income: ${income}
        - Total Expenses: ${expenses}
        - Expense Breakdown: ${expenseBreakdown}
        
        Focus on spending habits, potential savings, or areas of concern. Be encouraging.
        `;
        
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });
        
        return response.text.trim();
    } catch (error) {
        console.error("Error getting financial insight:", error);
        return "Sorry, I couldn't generate an insight at this moment. Please try again later.";
    }
};

export const getSpendingPrediction = async (transactions: any[], currency: string): Promise<string> => {
    try {
        const prompt = `
        Based on the following recent expense transactions, predict the total spending for the current month in ${currency}. 
        Transactions:
        ${JSON.stringify(transactions.slice(0, 20).map(t => ({ title: t.title, amount: t.amount, date: t.date, category: t.category })))}
        
        Provide a short, one-sentence prediction. For example: "Based on your current spending, you are on track to spend approximately ${currency}X this month."
        `;
        
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });

        return response.text.trim();

    } catch(error) {
        console.error("Error getting spending prediction:", error);
        return "Could not predict spending at this time.";
    }
};

export const getFinancialHealthScore = async (
    income: number,
    expenses: number,
    savings: number,
    budgetPerformance: string
): Promise<{ score: number; tip: string } | null> => {
    try {
        const prompt = `
        Analyze the following monthly financial data:
        - Total Income: ${income}
        - Total Expenses: ${expenses}
        - Total Savings: ${savings}
        - Budget Performance: ${budgetPerformance}

        Based on this, calculate a financial health score from 0 to 100. A score of 100 represents excellent financial health (high savings rate, expenses well below income, budgets on track). A score of 0 represents poor financial health.

        Also, provide one short, actionable tip for improvement.
        `;

        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        score: {
                            type: Type.INTEGER,
                            description: "The financial health score from 0 to 100."
                        },
                        tip: {
                            type: Type.STRING,
                            description: "A short, actionable tip for improvement."
                        }
                    },
                    required: ["score", "tip"]
                }
            }
        });

        const jsonString = response.text.trim();
        return JSON.parse(jsonString) as { score: number; tip: string };

    } catch (error) {
        console.error("Error getting financial health score:", error);
        return null;
    }
};

export const generateBudgetPlan = async (
    transactions: Transaction[]
): Promise<{ category: string; limit: number }[] | null> => {
    try {
        const prompt = `
        As a financial advisor, analyze the following historical expense data. Based on the spending patterns, generate a reasonable and slightly conservative monthly budget plan. The budget should help the user save money but still be realistic.
        Round the budget limits to the nearest whole number.

        Historical Expense Data:
        ${JSON.stringify(transactions.map(t => ({ category: t.category, amount: t.amount, date: t.date })))}

        Return a JSON array of budget objects.
        `;

        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            category: {
                                type: Type.STRING,
                                description: "The expense category."
                            },
                            limit: {
                                type: Type.NUMBER,
                                description: "The suggested monthly budget limit for this category."
                            }
                        },
                        required: ["category", "limit"]
                    }
                }
            }
        });
        
        const jsonString = response.text.trim();
        return JSON.parse(jsonString) as { category: string; limit: number }[];

    } catch (error) {
        console.error("Error generating budget plan:", error);
        return null;
    }
};