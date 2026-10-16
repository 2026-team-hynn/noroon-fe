type ShareResultOptions = {
  title: string;
  message: string;
  url: string;
};

/** Share the message and link together so share targets do not insert a newline. */
export async function shareResult({
  title,
  message,
  url,
}: ShareResultOptions): Promise<void> {
  const text = `${message.trim()} ${url}`;

  if (navigator.share) {
    await navigator.share({ title, text });
    return;
  }

  await navigator.clipboard.writeText(text);
}
