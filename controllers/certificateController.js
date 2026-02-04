import { supabaseAdmin } from '../config/supabase.js';

export const getAllCertificates = async (req, res) => {
  try {
    const { gem_id } = req.query;

    let query = supabaseAdmin
      .from('certificates')
      .select(`
        *,
        gems (
          id,
          name,
          gem_type
        )
      `)
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false });

    if (gem_id) {
      query = query.eq('gem_id', gem_id);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Get certificates error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch certificates'
    });
  }
};

export const getCertificateById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabaseAdmin
      .from('certificates')
      .select(`
        *,
        gems (
          id,
          name,
          gem_type,
          carat_weight,
          color
        )
      `)
      .eq('id', id)
      .eq('user_id', req.userId)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Get certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch certificate'
    });
  }
};

export const createCertificate = async (req, res) => {
  try {
    const certificateData = {
      ...req.body,
      user_id: req.userId
    };

    const { data, error } = await supabaseAdmin
      .from('certificates')
      .insert(certificateData)
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Create certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create certificate'
    });
  }
};

export const updateCertificate = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.user_id;
    delete updateData.created_at;

    const { data, error } = await supabaseAdmin
      .from('certificates')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', req.userId)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Update certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update certificate'
    });
  }
};

export const deleteCertificate = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabaseAdmin
      .from('certificates')
      .delete()
      .eq('id', id)
      .eq('user_id', req.userId);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Certificate deleted successfully'
    });
  } catch (error) {
    console.error('Delete certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete certificate'
    });
  }
};

export const uploadCertificateFile = async (req, res) => {
  try {
    const { id } = req.params;
    const file = req.body.file;
    const fileName = `${req.userId}/${id}/${Date.now()}_${req.body.fileName}`;

    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from('certificates')
      .upload(fileName, file, {
        contentType: req.body.fileType,
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabaseAdmin.storage
      .from('certificates')
      .getPublicUrl(fileName);

    const { data, error } = await supabaseAdmin
      .from('certificates')
      .update({ file_url: publicUrl })
      .eq('id', id)
      .eq('user_id', req.userId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Upload certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload certificate'
    });
  }
};