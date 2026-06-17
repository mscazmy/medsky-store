import { useQuery } from '@tanstack/react-query'
import { getAllCustomers } from '../../lib/api'
import { Users } from 'lucide-react'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

export default function AdminCustomers() {
  const { data, isLoading } = useQuery({ queryKey: ['all-customers'], queryFn: getAllCustomers })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <Users size={24} className="text-sky-500" /> Customers
      </h1>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {['Customer', 'Phone', 'City', 'Country', 'Address'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {data?.data?.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-300 flex items-center justify-center font-bold text-sm shrink-0">
                          {(c.full_name || 'A')?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">{c.full_name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{c.phone || '-'}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{c.city || '-'}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{c.country || '-'}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 max-w-[200px] truncate">{c.address || '-'}</td>
                  </tr>
                ))}
                {!data?.data?.length && (
                  <tr><td colSpan={5} className="text-center py-12 text-gray-400">No customers yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
