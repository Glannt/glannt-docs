export const PSH_DOWNLOAD =
  'https://github.com/Glannt/PortableSoftwareHub/releases/latest/download/portable-software-hub.exe';
export const PSH_RELEASE =
  'https://github.com/Glannt/PortableSoftwareHub/releases/latest';

export type Product = {
  id: 'psh' | 'so-cai' | 'image-converter' | 'newic';
  name: string;
  status: 'Hub chính' | 'Đã phát hành' | 'Sắp ra mắt' | 'Đang phát triển';
  tagline: string;
  /** Slug in projects.json. */
  docs?: string;
};

export const products: Product[] = [
  {
    id: 'psh',
    name: 'PortableSoftwareHub',
    status: 'Hub chính',
    tagline:
      'App desktop cho Windows: cài, cập nhật, mở và gỡ phần mềm Glannt ở một chỗ.',
    docs: 'portable-software-hub',
  },
  {
    id: 'so-cai',
    name: 'Sổ Cái',
    status: 'Đã phát hành',
    tagline: 'Rà soát, đối soát hóa đơn KiotViet từ tệp Excel.',
    docs: 'acc-soft',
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
