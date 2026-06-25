import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { contractsQuerySchema } from '@/lib/validations';

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const params = Object.fromEntries(request.nextUrl.searchParams);
  const parsed = contractsQuerySchema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  }

  const { page, limit, riskLevel, contractType, search, sortBy, sortOrder } = parsed.data;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('contracts')
    .select('*', { count: 'exact' })
    .eq('user_id', user.id);

  if (riskLevel) query = query.eq('risk_level', riskLevel);
  if (contractType) query = query.eq('contract_type', contractType);
  if (search) query = query.ilike('file_name', `%${search}%`);

  const sortColumn = sortBy === 'risk_score' ? 'overall_risk_score' : 'created_at';
  query = query.order(sortColumn, { ascending: sortOrder === 'asc' });
  query = query.range(offset, offset + limit - 1);

  const { data, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    contracts: data,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  });
}
