import {api} from "./api";
import {Telegraph} from "../types/telegraph";

export const telegraphApi = {
    getRecent: async (limit = 10): Promise<Telegraph[]> => {
        try{
            const response = await api.get<Telegraph[]>(`/api/telegraph?limit=${limit}`);
            console.log("ApiTest : ", response.data);
            return response.data;
        }catch(error){
            console.error("getRecent 요청실패 : ",error);
            return [];
        }
    }
};