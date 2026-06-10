/**
 * SATTVA DENTALS — API Client Helper
 *
 * Handles communication with the /api/analyze endpoint.
 * The server now returns immediately (fire-and-forget ML call),
 * so we no longer need a long timeout here.
 */

export class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = "APIError";
  }
}

interface SubmitAssessmentResponse {
  assessmentId: string;
}

/**
 * Submit a completed assessment form to the backend for analysis.
 * The server creates the assessment, uploads the image, and fires off
 * the ML service in the background. It returns immediately with the assessmentId.
 *
 * @param formData - Multipart form data containing the image file and questionnaire JSON
 * @returns Object with the created assessmentId
 * @throws APIError on server errors
 */
export async function submitAssessment(
  formData: FormData
): Promise<SubmitAssessmentResponse> {
  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = "Something went wrong. Please try again.";
      let errorCode: string | undefined;

      try {
        const errorBody = await response.json();
        errorMessage = errorBody.error || errorBody.message || errorMessage;
        errorCode = errorBody.code;
      } catch {
        // Response body wasn't JSON — use default message
      }

      throw new APIError(errorMessage, response.status, errorCode);
    }

    const data = await response.json();
    return { assessmentId: data.data?.assessmentId || data.assessmentId };
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }

    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new APIError(
        "Unable to connect. Please check your internet connection.",
        0,
        "NETWORK_ERROR"
      );
    }

    throw new APIError(
      "An unexpected error occurred. Please try again.",
      500,
      "UNKNOWN"
    );
  }
}
