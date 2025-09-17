import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BookOpenIcon, 
  UserGroupIcon, 
  ClockIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import axios from 'axios';

const NovelDetailPage = () => {
  const { novelId } = useParams();
  const { isAuthenticated } = useAuth();
  const [novel, setNovel] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [userProgress, setUserProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNovelData = async () => {
      try {
        // 獲取小說詳情
        const novelResponse = await axios.get(`/api/novels/${novelId}`);
        setNovel(novelResponse.data);

        // 獲取章節列表
        const chaptersResponse = await axios.get(`/api/novels/${novelId}/chapters`);
        setChapters(chaptersResponse.data);

        // 獲取角色列表
        const charactersResponse = await axios.get(`/api/novels/${novelId}/characters`);
        setCharacters(charactersResponse.data);

        // 如果用戶已登入，獲取閱讀進度
        if (isAuthenticated) {
          try {
            const progressResponse = await axios.get(`/api/users/me/progress/${novelId}`);
            setUserProgress(progressResponse.data);
          } catch (error) {
            // 如果沒有進度記錄，這是正常的
            console.log('No progress found for this novel');
          }
        }
      } catch (error) {
        console.error('Failed to fetch novel data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNovelData();
  }, [novelId, isAuthenticated]);

  const getNextChapterToRead = () => {
    if (!chapters.length) return null;
    
    if (userProgress) {
      const currentChapterIndex = chapters.findIndex(
        chapter => chapter.id === userProgress.current_chapter_id
      );
      
      // 如果找到當前章節，返回下一章節，否則返回當前章節
      if (currentChapterIndex !== -1) {
        return chapters[currentChapterIndex + 1] || chapters[currentChapterIndex];
      }
    }
    
    // 如果沒有進度，返回第一章
    return chapters[0];
  };

  const nextChapter = getNextChapterToRead();

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-6"></div>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="h-64 bg-muted rounded mb-6"></div>
              <div className="h-6 bg-muted rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-muted rounded w-full mb-2"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
            </div>
            <div>
              <div className="h-48 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!novel) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">小說不存在</h1>
          <Button asChild>
            <Link to="/novels">返回小說列表</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 返回按鈕 */}
      <Button variant="ghost" asChild className="mb-6">
        <Link to="/novels">
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          返回小說列表
        </Link>
      </Button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* 主要內容 */}
        <div className="lg:col-span-2">
          {/* 小說資訊 */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                {novel.cover_image_url && (
                  <img 
                    src={novel.cover_image_url} 
                    alt={novel.title}
                    className="w-32 h-48 object-cover rounded-lg"
                  />
                )}
                <div className="flex-1">
                  <CardTitle className="text-3xl mb-2">{novel.title}</CardTitle>
                  <CardDescription className="text-lg mb-4">
                    作者：{novel.author}
                  </CardDescription>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="secondary">
                      <BookOpenIcon className="w-3 h-3 mr-1" />
                      {chapters.length} 章節
                    </Badge>
                    <Badge variant="secondary">
                      <UserGroupIcon className="w-3 h-3 mr-1" />
                      {characters.length} 角色
                    </Badge>
                    <Badge variant="secondary">
                      <ClockIcon className="w-3 h-3 mr-1" />
                      {new Date(novel.created_at).toLocaleDateString()}
                    </Badge>
                  </div>

                  {/* 閱讀按鈕 */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    {nextChapter && (
                      <Button asChild size="lg">
                        <Link to={`/novels/${novelId}/chapters/${nextChapter.id}`}>
                          <BookOpenIcon className="w-4 h-4 mr-2" />
                          {userProgress ? '繼續閱讀' : '開始閱讀'}
                        </Link>
                      </Button>
                    )}
                    <Button variant="outline" asChild>
                      <Link to={`/novels/${novelId}/characters`}>
                        <UserGroupIcon className="w-4 h-4 mr-2" />
                        角色介紹
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <h3 className="text-lg font-semibold mb-2">故事簡介</h3>
              <p className="text-muted-foreground leading-relaxed">
                {novel.description}
              </p>
            </CardContent>
          </Card>

          {/* 閱讀進度 */}
          {userProgress && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>我的閱讀進度</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between text-sm mb-2">
                  <span>進度</span>
                  <span>{Math.round(userProgress.read_percentage)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 mb-4">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${userProgress.read_percentage}%` }}
                  ></div>
                </div>
                <p className="text-sm text-muted-foreground">
                  最後閱讀：{new Date(userProgress.last_read_at).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          )}

          {/* 章節列表 */}
          <Card>
            <CardHeader>
              <CardTitle>章節列表</CardTitle>
              <CardDescription>
                共 {chapters.length} 個章節
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {chapters.map((chapter, index) => (
                  <div 
                    key={chapter.id}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium">
                        第 {index + 1} 章：{chapter.title}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        更新時間：{new Date(chapter.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/novels/${novelId}/chapters/${chapter.id}`}>
                        閱讀
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 側邊欄 */}
        <div>
          {/* 角色預覽 */}
          <Card>
            <CardHeader>
              <CardTitle>主要角色</CardTitle>
              <CardDescription>
                {characters.length > 0 ? `共 ${characters.length} 個角色` : '暫無角色資訊'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {characters.length > 0 ? (
                <div className="space-y-4">
                  {characters.slice(0, 3).map((character) => (
                    <div key={character.id} className="flex items-start gap-3">
                      {character.image_url && (
                        <img 
                          src={character.image_url} 
                          alt={character.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <h4 className="font-medium">{character.name}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {character.description}
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  {characters.length > 3 && (
                    <Button variant="outline" size="sm" asChild className="w-full">
                      <Link to={`/novels/${novelId}/characters`}>
                        查看全部角色
                      </Link>
                    </Button>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  暫無角色資訊
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default NovelDetailPage;

