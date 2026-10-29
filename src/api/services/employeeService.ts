import api from "../axios";

export interface Employee {
  id: string;
  companyId: string;
  companyName: string | null;
  name: string | null;
  email: string | null;
  isActive: boolean;
  hasProfilePhoto: boolean;
}

export const getEmployeeById = async (
  employeeId: string,
): Promise<Employee> => {
  const response = await api.get(`/employees/${employeeId}`);
  return response.data;
};

export interface UploadEmployeeProfilePhotoParams {
  employeeId: string;
  imageUri: string;
  fileName?: string;
  mimeType?: string;
}

export const uploadEmployeeProfilePhoto = async ({
  employeeId,
  imageUri,
  fileName,
  mimeType,
}: UploadEmployeeProfilePhotoParams) => {
  const formData = new FormData();
  const resolvedFileName = fileName ?? `profile-${Date.now()}.jpg`;
  const resolvedMimeType = mimeType ?? "image/jpeg";

  formData.append("photo", {
    uri: imageUri,
    name: resolvedFileName,
    type: resolvedMimeType,
  } as any);

  const response = await api.patch(
    `/employees/${employeeId}/profile-photo`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return response.data;
};
