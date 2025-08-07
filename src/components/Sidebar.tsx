import Link from 'next/link';

const Sidebar = () => {
  return (
    <aside className="w-64 bg-gray-800 text-white p-4">
      <h2 className="text-2xl font-bold mb-4">Unomi Dashboard</h2>
      <nav>
        <ul>
          <li>
            <Link href="/" className="block py-2 px-4 rounded hover:bg-gray-700">
              Metrics
            </Link>
          </li>
          <li>
            <Link href="/segments" className="block py-2 px-4 rounded hover:bg-gray-700">
              Segments
            </Link>
          </li>
          <li>
            <Link href="/personalizations" className="block py-2 px-4 rounded hover:bg-gray-700">
              Personalizations
            </Link>
          </li>
          <li>
            <Link href="/rules" className="block py-2 px-4 rounded hover:bg-gray-700">
              Rules
            </Link>
          </li>
          <li>
            <Link href="/scopes" className="block py-2 px-4 rounded hover:bg-gray-700">
              Scopes
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
