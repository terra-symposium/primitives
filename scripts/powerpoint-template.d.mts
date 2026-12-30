/**
 * scripts/powerpoint-template.d.mts
 * Public contract for converting a presentation archive into an Office template.
 */

/**
 * Converts the presentation content type and saves the resulting template.
 *
 * @param srcPath Source PowerPoint presentation path.
 * @param destPath Destination template path.
 *
 * @return Resolves once the converted template has been written.
 */
export function createPowerPointTemplate(srcPath: string, destPath: string): Promise<void>;
