export interface NoteRow {
  id: string
  name: string
  status: string
  createdAt: string
}

export const rows: NoteRow[] = [
  {
    id: 'note-1',
    name: 'یادداشت نخست',
    status: 'فعال',
    createdAt: '1405/08/20',
  },
  {
    id: 'note-2',
    name: 'یادداشت دوم',
    status: 'بسته',
    createdAt: '1405/08/21',
  },
  {
    id: 'note-3',
    name: 'نام یکتای آزمایشی',
    status: 'در انتظار',
    createdAt: '1405/08/22',
  },
]
