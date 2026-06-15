<template>
  <el-dialog
    :title="isEdit ? '编辑文章' : '创建文章'"
    v-model="dialogVisible"
    width="50%"
    destroy-on-close
    @close="handleClose"
  >
    <el-form :rules="rules" ref="formRef" :model="formData" label-width="120px">
      <el-form-item label="文章标题" prop="title">
        <el-input
          v-model="formData.title"
          placeholder="请输入文章标题"
          maxlength="20"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="所属分类" prop="categoryId">
        <el-select v-model="formData.categoryId" placeholder="请选择分类">
          <el-option
            v-for="item in props.categoryList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="文章摘要" prop="summary">
        <el-input
          type="textarea"
          v-model="formData.summary"
          placeholder="请输入文章摘要(可选)"
          maxlength="1000"
          show-word-limit
          rows="4"
        />
      </el-form-item>
      <el-form-item label="标签" prop="tags">
        <el-select
          v-model="formData.tagArray"
          placeholder="请输入文章标签(多个标签用英文逗号隔开)"
          multiple
          filterable
          allow-create
          style="width: 100%"
        >
          <el-option
            v-for="tag in commonTags"
            :key="tag"
            :label="tag"
            :value="tag"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="封面图片">
        <div class="cover-upload">
          <el-upload
            class="avator-upload"
            action="#"
            :before-upload="beforeUpload"
            :http-request="handleUploadRequest"
            :show-file-list="false"
            accept="image/*"
          >
            <div v-if="!imageUrl" class="cover-placeholder">
              <p>点击上传图片</p>
            </div>
            <img v-else class="cover-img" :src="imageUrl" alt="封面图片" />
          </el-upload>
          <div v-if="imageUrl" class="cover-remove">
            <el-button type="danger" @click="handleRemove">移除封面</el-button>
          </div>
        </div>
      </el-form-item>
      <el-form-item label="内容" prop="content">
        <RichTextEditor
          v-model="formData.content"
          placeholder="请输入文章内容"
          :maxCharCount="5000"
          minHeight="400px"
          @change="handleContentChange"
          @created="handleEditorCreated"
        />
      </el-form-item>
    </el-form>
    <div v-if="btnPreview">
      <h3>预览效果</h3>
      <div v-html="formData.content"></div>
    </div>
    <template #footer>
      <el-button @click="btnPreview = !btnPreview">{{
        btnPreview ? "隐藏预览" : "预览效果"
      }}</el-button>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">{{
        isEdit ? "更新文章" : "创建文章"
      }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ElUpload, ElMessage, ElButton } from "element-plus";
import { ref, reactive, computed, nextTick, watch } from "vue";
import {
  uploadFile,
  createArticle,
  updateArticle,
  changeArticleStatus,
} from "@/api/admin";
import { FileBaseUrl } from "@/config/index";
import RichTextEditor from "@/components/RichTextEditor.vue";
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  categoryList: {
    type: Array,
    default: () => [],
  },
  article: {
    type: Object,
    default: null,
  },
});
const emit = defineEmits(["update:modelValue", "success"]);
const dialogVisible = computed({
  get() {
    return props.modelValue;
  },
  set(val) {
    emit("update:modelValue", val);
  },
});
const isEdit = computed(() => !!props.article?.id);
const handleClose = () => {
  formRef.value?.resetFields();
  resetFormData();
  handleRemove();
  emit("update:modelValue", false);
};

//监听编辑数据
const initialFormData = {
  title: "",
  content: "",
  coverImage: "",
  categoryId: "",
  summary: "",
  tags: "",
  tagArray: [],
  id: "",
};

// 重置表单数据的辅助函数
const resetFormData = () => {
  Object.assign(formData, initialFormData);
  businessId.value = null;
  imageUrl.value = "";
  formData.tagArray = [];
};

watch(
  () => props.article,
  (newVal) => {
    if (newVal) {
      nextTick(() => {
        Object.assign(formData, initialFormData, newVal);
        businessId.value = newVal.businessId;
        imageUrl.value = FileBaseUrl + newVal.coverImage;
      });
    }
  },
  { immediate: true },
);

// 新增时重置表单数据：dialogVisible 变为 true 且非编辑模式
watch(dialogVisible, (val) => {
  if (val && !isEdit.value) {
    nextTick(() => {
      resetFormData();
    });
  }
});

const beforeUpload = (file) => {
  const isLt5M = file.size / 1024 / 1024 < 5;
  const isImage = file.type.startsWith("image/");
  if (!isImage) {
    ElMessage.error("请上传图片");
    return false;
  }
  if (!isLt5M) {
    ElMessage.error("上传图片大小不能超过5M");
    return false;
  }
  return true;
};
const businessId = ref(null);
const handleUploadRequest = async ({ file }) => {
  //uuid
  businessId.value = crypto.randomUUID();
  const filesRes = await uploadFile(file, {
    businessId: businessId.value,
  });
  //拼接完整的图片地址
  imageUrl.value = FileBaseUrl + filesRes.filePath;
  formData.coverImage = filesRes.filePath;
};
const handleRemove = () => {
  imageUrl.value = "";
  formData.coverImage = "";
};
//富文本相关
const handleContentChange = (content) => {
  formData.content = content.html;
  formRef.value?.validateField("content");
};
const editorRef = ref(null);
const handleEditorCreated = (editor) => {
  editorRef.value = editor;
  //编辑
  if (formData.content && editor) {
    nextTick(() => {
      editor.setHtml(formData.content);
    });
  }
};

//表单数据
const formData = reactive({
  title: "",
  content: "",
  coverImage: "",
  categoryId: "",
  summary: "",
  tags: "",
  tagArray: [],
  id: "",
});
const rules = reactive({
  title: [
    {
      required: true,
      message: "请输入文章标题",
      trigger: "blur",
    },
    {
      min: 0,
      max: 200,
      message: "文章标题最多200个字符",
      trigger: "blur",
    },
  ],
  categoryId: [
    {
      required: true,
      message: "请选择文章分类",
      trigger: "change",
    },
  ],
  content: [
    {
      required: true,
      message: "请输入文章内容",
      trigger: "blur",
    },
    {
      min: 0,
      max: 5000,
      message: "文章内容最多5000个字符",
      trigger: "blur",
    },
  ],
});
const commonTags = [
  "情绪管理",
  "焦虑",
  "抑郁",
  "压力",
  "睡眠",
  "冥想",
  "正念",
  "放松",
  "心理健康",
  "自我成长",
  "人际关系",
  "工作压力",
  "学习方法",
  "生活技巧",
];
const imageUrl = ref("");
const btnPreview = ref(false);
const loading = ref(false);
const formRef = ref();

const handleSubmit = async () => {
  if (!formRef.value) return;
  try {
    await formRef.value.validate();
  } catch {
    return;
  }
  loading.value = true;
  const submitData = { ...formData, tags: formData.tagArray.join(",") };
  delete submitData.tagArray;
  try {
    if (isEdit.value) {
      await updateArticle(submitData.id, submitData);
      ElMessage.success("更新文章成功");
    } else {
      await createArticle(submitData);
      ElMessage.success("创建文章成功");
    }
    emit("success");
    dialogVisible.value = false;
  } catch (error) {
    console.error(error);
    ElMessage.error(
      error?.message || (isEdit.value ? "更新文章失败" : "创建文章失败"),
    );
  } finally {
    loading.value = false;
  }
};
</script>
<style lang="scss" scoped>
.cover-placeholder {
  width: 200px;
  height: 120px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  color: #8b949e;
  background-color: #f6f8fa;
}
.cover-img {
  width: 200px;
  height: 120px;
  display: block;
}
</style>
