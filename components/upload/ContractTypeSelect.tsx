'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { CONTRACT_TYPE_OPTIONS, type ContractType } from '@/types/analysis';

interface ContractTypeSelectProps {
  value: ContractType;
  onChange: (value: ContractType) => void;
}

export function ContractTypeSelect({ value, onChange }: ContractTypeSelectProps) {
  return (
    <div className="space-y-2">
      <Label>Contract Type</Label>
      <Select value={value} onValueChange={(v) => onChange(v as ContractType)}>
        <SelectTrigger>
          <SelectValue placeholder="Select contract type" />
        </SelectTrigger>
        <SelectContent>
          {CONTRACT_TYPE_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
