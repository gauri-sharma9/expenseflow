export default function getErrorMessage(error) {
  const data = error.response?.data;

  if (data?.errors?.length) {
    return data.errors.map((item) => item.message).join('. ');
  }

  return data?.message || 'Something went wrong. Please try again.';
}