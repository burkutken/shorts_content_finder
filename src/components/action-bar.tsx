'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SCRIPT_TYPES } from '@/lib/constants';
import { Plus, X, Search } from 'lucide-react';

type ActionBarProps = {
  isFormOpen: boolean;
  onNewScript: () => void;
  onClose: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterType: string;
  setFilterType: (type: string) => void;
};

export default function ActionBar({
  isFormOpen,
  onNewScript,
  onClose,
  searchTerm,
  setSearchTerm,
  filterType,
  setFilterType,
}: ActionBarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 items-center p-4 border-4 border-black bg-card">
      <Button
        onClick={isFormOpen ? onClose : onNewScript}
        variant="outline"
        className="w-full md:w-auto font-bold uppercase border-2 border-black hover:bg-accent hover:text-accent-foreground"
      >
        {isFormOpen ? (
          <>
            <X className="mr-2 h-4 w-4" /> Close
          </>
        ) : (
          <>
            <Plus className="mr-2 h-4 w-4" /> New Script
          </>
        )}
      </Button>
      <div className="flex-grow w-full flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="SEARCH BY TITLE OR TOPIC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 border-2 border-black placeholder:text-muted-foreground placeholder:font-bold placeholder:uppercase"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full md:w-[200px] border-2 border-black font-bold uppercase">
            <SelectValue placeholder="FILTER BY TYPE" />
          </SelectTrigger>
          <SelectContent className="border-2 border-black">
            <SelectItem value="all" className="font-bold uppercase">All Types</SelectItem>
            {SCRIPT_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="font-bold uppercase">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
