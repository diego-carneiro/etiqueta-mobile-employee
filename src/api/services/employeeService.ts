import api from "../axios";

export interface Employee {
  id: string;
  companyId: string;
  companyName: string | null;
  name: string | null;
  email: string | null;
  /** CPF do funcionário (no backend, `taxId`). */
  taxId: string | null;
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
}: UploadEmployeeProfilePhotoParams): Promise<void> => {
  const formData = new FormData();
  const resolvedFileName = fileName ?? `profile-${Date.now()}.jpg`;
  const resolvedMimeType = mimeType ?? "image/jpeg";

  formData.append("photo", {
    uri: imageUri,
    name: resolvedFileName,
    type: resolvedMimeType,
  } as any);

  // 204 sem corpo. O axios define o boundary do multipart sozinho.
  await api.patch(`/employees/${employeeId}/profile-photo`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

/** URL da foto (GET binário, exige o header Authorization). */
export const employeeProfilePhotoPath = (employeeId: string) =>
  `/employees/${employeeId}/profile-photo`;
