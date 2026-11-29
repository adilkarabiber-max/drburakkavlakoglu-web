// Patient file uploads (photos / PDF reports)
import { tx, withExtra } from '@/lib/tx';
export const FILE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'application/pdf': 'pdf',
};
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_FILES = 8;
export const FILE_PATH_RE = /^\d{4}-\d{2}\/[0-9a-f-]{36}\.(jpg|png|webp|heic|heif|pdf)$/;

export const FL = {
  tr: {
    label: 'Fotoğraf veya rapor (isteğe bağlı)',
    add: 'Fotoğraf / PDF ekleyin',
    hint: 'JPG, PNG, HEIC veya PDF · dosya başına en fazla 10 MB · en fazla 8 dosya',
    uploading: 'Yükleniyor…',
    errType: 'Bu dosya türü desteklenmiyor.',
    errSize: 'Dosya 10 MB’tan büyük.',
    errMax: 'En fazla 8 dosya ekleyebilirsiniz.',
    errUp: 'Yüklenemedi, tekrar deneyin.',
    remove: 'Kaldır',
    wait: 'Dosyalar yükleniyor, lütfen bekleyin.',
  },
  de: {
    label: 'Fotos oder Befunde (optional)',
    add: 'Foto / PDF hinzufügen',
    hint: 'JPG, PNG, HEIC oder PDF · max. 10 MB pro Datei · bis zu 8 Dateien',
    uploading: 'Wird hochgeladen…',
    errType: 'Dieser Dateityp wird nicht unterstützt.',
    errSize: 'Die Datei ist größer als 10 MB.',
    errMax: 'Sie können bis zu 8 Dateien hinzufügen.',
    errUp: 'Upload fehlgeschlagen, bitte erneut versuchen.',
    remove: 'Entfernen',
    wait: 'Dateien werden noch hochgeladen, bitte kurz warten.',
  },
  en: {
    label: 'Photos or reports (optional)',
    add: 'Add photo / PDF',
    hint: 'JPG, PNG, HEIC or PDF · up to 10 MB per file · max. 8 files',
    uploading: 'Uploading…',
    errType: 'This file type is not supported.',
    errSize: 'The file is larger than 10 MB.',
    errMax: 'You can add up to 8 files.',
    errUp: 'Upload failed, please try again.',
    remove: 'Remove',
    wait: 'Files are still uploading, please wait.',
  },
  es: {
    label: 'Fotos o informes (opcional)',
    add: 'Añadir foto / PDF',
    hint: 'JPG, PNG, HEIC o PDF · hasta 10 MB por archivo · máx. 8 archivos',
    uploading: 'Subiendo…',
    errType: 'Este tipo de archivo no es compatible.',
    errSize: 'El archivo supera los 10 MB.',
    errMax: 'Puede añadir hasta 8 archivos.',
    errUp: 'No se pudo subir, inténtelo de nuevo.',
    remove: 'Eliminar',
    wait: 'Los archivos aún se están subiendo, espere un momento.',
  },
};
withExtra(FL);
