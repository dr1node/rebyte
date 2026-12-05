import type { Language } from './LanguageContext';
import { getLocalizedTool } from './toolTranslations';
import type { Tool } from './tools';

export type ToolFaq = {
  question: string;
  answer: string;
};

export function getToolPrivacyText(tool: Tool, language: Language) {
  if (tool.slug === 'ping-test') {
    return language === 'id'
      ? 'Alamat publik yang Anda masukkan dikirim ke endpoint ReByte agar server dapat mengukur waktu responsnya. Alamat jaringan lokal dan privat diblokir; jangan masukkan URL yang berisi informasi sensitif.'
      : 'The public address you enter is sent to ReByte’s endpoint so the server can measure its response time. Local and private network addresses are blocked; do not enter URLs containing sensitive information.';
  }

  if (tool.slug === 'remove-background') {
    return language === 'id'
      ? 'Gambar diproses secara lokal di browser dan tidak diunggah ke ReByte. Browser mungkin perlu mengunduh model AI saat pertama kali digunakan; model tersebut kemudian disimpan di cache browser.'
      : 'Images are processed locally in your browser and are not uploaded to ReByte. Your browser may need to download the AI model on first use; the model is then cached by the browser.';
  }

  if (tool.slug === 'monthly-budget') {
    return language === 'id'
      ? 'Transaksi disimpan di penyimpanan lokal browser pada perangkat ini dan tidak disinkronkan ke ReByte. Hapus data browser jika ingin menghapus salinan yang tersimpan.'
      : 'Transactions are stored in this browser’s local storage on this device and are not synced to ReByte. Clear the browser-stored data when you want to remove that copy.';
  }

  return language === 'id'
    ? 'Input dan file diproses secara lokal di browser Anda, bukan diunggah ke server ReByte. Hasil hanya tersimpan jika Anda mengunduhnya atau menggunakan fitur penyimpanan browser yang tersedia.'
    : 'Your input and files are processed locally in your browser, not uploaded to ReByte servers. Results are saved only if you download them or use an available browser-storage feature.';
}

export function getToolSeoFaqs(tool: Tool, language: Language): ToolFaq[] {
  const localizedTool = getLocalizedTool(tool, language);
  const isIndonesian = language === 'id';

  return [
    {
      question: isIndonesian
        ? `Apa yang bisa dilakukan dengan ${localizedTool.name}?`
        : `What can I do with ${localizedTool.name}?`,
      answer: localizedTool.description,
    },
    {
      question: isIndonesian
        ? `Apakah ${localizedTool.name} gratis?`
        : `Is ${localizedTool.name} free to use?`,
      answer: isIndonesian
        ? 'Ya. Tool ini gratis digunakan dan tidak memerlukan akun.'
        : 'Yes. This tool is free to use and does not require an account.',
    },
    {
      question: isIndonesian
        ? `Apakah input saya diunggah saat menggunakan ${localizedTool.name}?`
        : `Is my input uploaded when I use ${localizedTool.name}?`,
      answer: getToolPrivacyText(tool, language),
    },
  ];
}
