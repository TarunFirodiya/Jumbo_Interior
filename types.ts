/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export interface SavedDesign {
  id: number;
  originalImage: string; // base64
  generatedImage: string; // base64
  homeTag: string;
  roomTag: string;
}
