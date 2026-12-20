/**
 * The WhatsApp group: payment screenshots, password changes, questions.
 * Used when the sheet's Settings tab has no whatsapp_link (that value wins when it is set).
 */
export const DEFAULT_WHATSAPP_LINK = "https://chat.whatsapp.com/CvC7zwWaqKY7bZwGNOTsZx?s=cl&p=a&iam=2";

/** Only https:// links from the sheet are used. */
export const isHttps = (url: string) => /^https:\/\//i.test(url);
