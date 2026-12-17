export const PSH_DOWNLOAD =
  'https://github.com/Glannt/PortableSoftwareHub/releases/latest/download/portable-software-hub.exe';

/** projects.json calls the app "acc-soft"; the page and docs call it Sổ Cái. */
export const names: Record<string, string> = { 'acc-soft': 'Sổ Cái' };

export type Product = {
  id: 'so-cai' | 'image-converter' | 'newic';
  name: string;
  status: 'Đã phát hành' | 'Sắp ra mắt' | 'Đang phát triển';
  tagline: string;
};

export const products: Product[] = [
  {
    id: 'so-cai',
    name: 'Sổ Cái',
    status: 'Đã phát hành',
    tagline: 'Rà soát, đối soát hóa đơn KiotViet từ tệp Excel.',
  },
  {
    id: 'image-converter',
    name: 'image-converter',
    status: 'Sắp ra mắt',
    tagline: 'Đổi hàng loạt ảnh JPG/PNG sang WebP hoặc AVIF, chạy offline.',
  },
  {
    id: 'newic',
    name: 'newic',
    status: 'Đang phát triển',
    tagline:
      'Đang phát triển. Khi phát hành, app sẽ có trong PortableSoftwareHub.',
  },
];
