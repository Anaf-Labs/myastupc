/** The one shape every API response uses. `body` is left out when there is nothing to return. */
export interface ApiResponse<B = undefined> {
  success: boolean;
  message: string;
  data?: B;
}