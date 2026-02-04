import { supabaseAdmin } from '../config/supabase.js';

export const getDashboardStats = async (req, res) => {
  try {
    // Get all gems
    const { data: gems, error: gemsError } = await supabaseAdmin
      .from('gems')
      .select('*')
      .eq('user_id', req.userId);

    if (gemsError) throw gemsError;

    // Get all sales
    const { data: sales, error: salesError } = await supabaseAdmin
      .from('sales')
      .select('*')
      .eq('user_id', req.userId);

    if (salesError) throw salesError;

    // Calculate statistics
    const availableGems = gems.filter(gem => gem.status === 'Available');
    const soldGems = gems.filter(gem => gem.status === 'Sold');

    const totalStockValue = availableGems.reduce(
      (sum, gem) => sum + parseFloat(gem.selling_price || 0),
      0
    );

    const totalSalesValue = sales.reduce(
      (sum, sale) => sum + parseFloat(sale.total || 0),
      0
    );

    const totalPurchaseCost = soldGems.reduce(
      (sum, gem) => sum + parseFloat(gem.purchase_price || 0),
      0
    );

    const totalProfit = totalSalesValue - totalPurchaseCost;

    // Get recent gems (last 5)
    const { data: recentGems, error: recentGemsError } = await supabaseAdmin
      .from('gems')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false })
      .limit(5);

    if (recentGemsError) throw recentGemsError;

    // Get recent sales (last 5)
    const { data: recentSales, error: recentSalesError } = await supabaseAdmin
      .from('sales')
      .select(`
        *,
        customers (
          id,
          name,
          email
        )
      `)
      .eq('user_id', req.userId)
      .order('sale_date', { ascending: false })
      .limit(5);

    if (recentSalesError) throw recentSalesError;

    res.json({
      success: true,
      data: {
        stats: {
          totalGems: gems.length,
          availableGems: availableGems.length,
          soldGems: soldGems.length,
          totalStockValue,
          totalSales: sales.length,
          totalSalesValue,
          totalProfit
        },
        recentGems,
        recentSales
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics'
    });
  }
};

export const getSalesAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    const { data: sales, error } = await supabaseAdmin
      .from('sales')
      .select('sale_date, total, currency')
      .eq('user_id', req.userId)
      .gte('sale_date', startDate.toISOString())
      .order('sale_date', { ascending: true });

    if (error) throw error;

    // Group sales by date
    const salesByDate = sales.reduce((acc, sale) => {
      const date = new Date(sale.sale_date).toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { date, total: 0, count: 0 };
      }
      acc[date].total += parseFloat(sale.total);
      acc[date].count += 1;
      return acc;
    }, {});

    const chartData = Object.values(salesByDate);

    res.json({
      success: true,
      data: chartData
    });
  } catch (error) {
    console.error('Get sales analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sales analytics'
    });
  }
};