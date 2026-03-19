import Link from 'next/link';
import { PawPrint, Grid3X3, Plus, Dice5, Download, Database } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center py-12">
        <div className="flex justify-center mb-4">
          <PawPrint className="h-16 w-16 text-neutral-400" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Plush ID Bank</h1>
        <p className="mt-3 text-lg text-neutral-500">為你的毛絨公仔們建立身份證明</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <QuickAction
          href="/gallery"
          icon={<Grid3X3 className="h-6 w-6" />}
          title="畫廊"
          description="瀏覽所有公仔"
        />
        <QuickAction
          href="/plush/new"
          icon={<Plus className="h-6 w-6" />}
          title="新增公仔"
          description="登記一位新成員"
        />
        <QuickAction
          href="/gallery?random=true"
          icon={<Dice5 className="h-6 w-6" />}
          title="隨機抽取"
          description="今天帶誰出門？"
        />
        <QuickAction
          href="/batch"
          icon={<Download className="h-6 w-6" />}
          title="批量導出"
          description="導出身份證 PDF"
        />
        <QuickAction
          href="/data"
          icon={<Database className="h-6 w-6" />}
          title="數據管理"
          description="導入/導出數據"
        />
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-lg border border-neutral-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-neutral-300 transition-all"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-neutral-500">{description}</p>
      </div>
    </Link>
  );
}
