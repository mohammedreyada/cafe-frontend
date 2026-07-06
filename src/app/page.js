import MenuClient from '@/components/MenuClient';

async function getMenu() {
  try {
    const response = await fetch(
      'https://cafe-backend-g8o7.onrender.com/api/menu',
      {
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    return data.data.menu;
  } catch (error) {
    console.error('Error fetching menu:', error);
    return [];
  }
}

export default async function Home() {
  const menu = await getMenu();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-8 text-center text-4xl font-bold text-green-700">
          Restaurant & Café
        </h1>

        <MenuClient menu={menu} />
      </div>
    </div>
  );
}