export const sendSuccess = (res, data = null, message = "OK", status = 200) =>
  res.status(status).json({
    success: true,
    message,
    data
  });

export const sendCreated = (res, data, message = "Created") =>
  sendSuccess(res, data, message, 201);

export const createHttpError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

