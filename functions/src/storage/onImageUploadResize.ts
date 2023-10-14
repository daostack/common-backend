import functions from "firebase-functions";
import { Storage } from "@google-cloud/storage";
import Jimp from "jimp";
import { isNil } from "lodash";

const storage = new Storage();

export const resizeImageOnUpload = functions.storage
  .object()
  .onFinalize(async (object) => {
    const filePath = object?.name;

    if (isNil(filePath)) {
      throw new Error("File path is null");
    }

    // Ensure the file is an image
    if ([".jpg", ".jpeg", ".png"].every((ext) => !filePath.endsWith(ext))) {
      return;
    }

    const bucketName = object.bucket;
    const bucket = storage.bucket(bucketName);
    const file = bucket.file(filePath);

    const [buffer] = await file.download();

    const image = await Jimp.read(buffer);
    image.resize(200, Jimp.AUTO);

    const mimeType = image.getMIME();
    const processedBuffer = await image.getBufferAsync(mimeType);

    await file.save(processedBuffer, {
      contentType: mimeType,
      metadata: {
        cacheControl: "public, max-age=31536000",
      },
    });
  });
