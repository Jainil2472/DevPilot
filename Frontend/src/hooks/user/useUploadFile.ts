import {
  confirmUploadFileService,
  filedata,
  uploadFileOnS3,
  uploadFileService,
} from "#/services/User.services";
import type {
  ConfirmUploadResponse,
  UploadFileVariables,
} from "#/types/user.types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useUploadFile() {
  const queryClient = useQueryClient();

  return useMutation<ConfirmUploadResponse, Error, UploadFileVariables>({
    mutationFn: async ({ file, purpose }) => {
      const meta = filedata(file);
      const { uploadUrl, key } :any = await uploadFileService(meta, purpose);
      await uploadFileOnS3(uploadUrl, file);
      const confirmed = await confirmUploadFileService(key, purpose, file.name);
      return confirmed;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
    },
    onError: (error) => {
      console.error("File upload failed:", error);
    },
  });
}
