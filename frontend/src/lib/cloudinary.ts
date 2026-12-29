import axios from "axios";
import api from "./api";

interface UploadSignature {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
}

export const uploadImage = async (file: File): Promise<string> => {
  const { data } = await api.get<{ data: UploadSignature }>("/upload/signature");
  const { signature, timestamp, apiKey, cloudName, folder } = data.data;

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const res = await axios.post<{ secure_url: string }>(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    form,
  );
  return res.data.secure_url;
};
